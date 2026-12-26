from contextlib import asynccontextmanager
from pathlib import Path  # noqa: E402

from api.routes import router
from configuration.logger.config import log
from configuration.middleware.jwt_auth_middleware import JWTAuthMiddleware
from configuration.middleware.ops_telemetry_middleware import OpsTelemetryMiddleware
from configuration.settings import configuration
from core.common.rsa_keys import load_pem_from_env
from db.db_connection import Database
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from starlette.middleware.authentication import AuthenticationMiddleware
from starlette_context.middleware import RawContextMiddleware


def create_app(skip_auth: bool = False) -> FastAPI:
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        # startup logic
        session = Database.get_sessionmaker()
        try:
            async with session() as conn:
                await conn.execute(text("SELECT 1"))
            app.state.db_connected = True
            log.info("✅ Database connected successfully")
        except Exception as e:
            app.state.db_connected = False
            log.error(f"❌ Database connection failed: {e}")
            if configuration.ENVIRONMENT in ["production", "staging"]:
                raise e
            log.warning(
                "⚠️ Continuing startup in degraded mode (db_connected=False) because ENVIRONMENT=%s",
                configuration.ENVIRONMENT,
            )

        # Check AI keys configuration
        if configuration.OPENAI_API_KEY:
            log.info("⚡ [PRODUCTION AI] OpenAI API configured. Real GPT scoring and Whisper transcription are ACTIVE.")
        elif configuration.GEMINI_API_KEY:
            log.info("⚡ [PRODUCTION AI] Gemini API configured. Real Gemini scoring, evaluation and transcription are ACTIVE.")
        else:
            log.warning("⚠️ [MOCK MODE] Neither OPENAI_API_KEY nor GEMINI_API_KEY is set. System will fallback to Mock provider.")

        log.info("Application startup complete.")
        yield

    if not load_rsa_private_key():
        log.error("❌ Error load RSA private key")
        raise Exception("Error load RSA private key")

    app = FastAPI(
        lifespan=lifespan,
        dependencies=[],
    )
    app.state.db_connected = False
    app.include_router(router)
    register_middlewares(app)

    return app


def register_middlewares(app: FastAPI):
    env = configuration.ENVIRONMENT
    if env in ["production", "staging"]:
        # Security middlewares hook for production/staging
        pass

    # Starlette executes middlewares in LIFO order (last added = outermost).
    # Desired runtime execution order (request -> response):
    #   1. CORSMiddleware (outermost: handles OPTIONS preflight & ensures CORS headers on 401/403/503/500)
    #   2. OpsTelemetryMiddleware (enforces IP blocking 403, Maintenance 503, records latency & logs)
    #   3. RawContextMiddleware (initializes starlette_context before JWTAuthMiddleware sets current user)
    #   4. AuthenticationMiddleware (validates JWT Bearer token & attaches request.user)
    app.add_middleware(
        AuthenticationMiddleware,
        backend=JWTAuthMiddleware(),
        on_error=JWTAuthMiddleware.auth_exception_handler,
    )
    app.add_middleware(RawContextMiddleware)
    app.add_middleware(OpsTelemetryMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=configuration.BACKEND_CORS_ORIGINS,
        allow_methods=configuration.BACKEND_CORS_METHODS,
        allow_headers=["*"],
        expose_headers=["*"],
    )


def load_rsa_private_key() -> bytes:
    env_key = load_pem_from_env(
        raw_value=configuration.JWT_RSA_PRIVATE_KEY,
        base64_value=configuration.JWT_RSA_PRIVATE_KEY_B64,
    )
    if env_key:
        return env_key

    base_dir = Path(__file__).resolve().parent
    current_kid = configuration.JWT_RSA_KEY_ID or configuration.RSA_KEY_MANIFEST.get("current_kid")
    rsa_path = base_dir / configuration.RSA_KEY_MANIFEST.get("keys").get(
        current_kid
    ).get("private_path")
    with open(rsa_path, "rb") as f:
        return f.read()


app = create_app(skip_auth=False)
