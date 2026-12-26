from __future__ import annotations

import hmac
import uuid
from typing import Any

from fastapi import Depends, FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, PlainTextResponse
from pydantic import BaseModel, Field

from interviewlm.cache.cache_manager import cache_manager
from interviewlm.config import settings
from interviewlm.datasets.manager import dataset_manager
from interviewlm.engines.cv_jd_engine import cv_engine, jd_engine
from interviewlm.engines.interview_engine import interview_fsm
from interviewlm.inference.engine import inference_gateway
from interviewlm.knowledge_base.rag_engine import knowledge_base
from interviewlm.memory.memory_manager import memory_manager
from interviewlm.models.registry import model_registry
from interviewlm.monitoring.telemetry import telemetry
from interviewlm.prompts.registry import prompt_registry
from interviewlm.queue.queue_manager import queue_manager
from interviewlm.rubrics.registry import rubric_registry
from interviewlm.schemas.domain import ExperienceLevel, StandardAPIResponse
from interviewlm.training.evaluator import evaluation_lab
from interviewlm.training.trainer import QLoRATrainingConfig, training_manager


class CVParseRequest(BaseModel):
    cv_text: str = Field(..., min_length=10, max_length=50000)
    document_id: str = ""


class CVAnalyzeRequest(BaseModel):
    cv_text: str = Field(..., min_length=10, max_length=50000)
    jd_text: str = Field(..., min_length=10, max_length=30000)
    user_id: str = Field(..., min_length=1, max_length=64)


class JDAnalyzeRequest(BaseModel):
    jd_text: str = Field(..., min_length=10, max_length=30000)
    title_hint: str = ""


class CreateSessionRequest(BaseModel):
    user_id: str = Field(..., min_length=1, max_length=64)
    industry: str = Field(default="it-software", max_length=64)
    target_role: str = Field(..., min_length=2, max_length=160)
    experience_level: ExperienceLevel = ExperienceLevel.JUNIOR
    skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    max_questions: int = Field(default=5, ge=2, le=12)


class SubmitAnswerRequest(BaseModel):
    user_id: str = Field(..., min_length=1, max_length=64)
    question_id: str = Field(..., min_length=2, max_length=64)
    answer_text: str = Field(..., min_length=1, max_length=10000)


class RagIngestRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    category: str = Field(default="technical_knowledge", max_length=64)
    industry: str = Field(default="general", max_length=64)
    content: str = Field(..., min_length=20, max_length=50000)
    source: str = Field(default="admin_kb", max_length=120)


class RagRetrieveRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=1000)
    industry: str | None = None
    category: str | None = None
    top_k: int = Field(default=4, ge=1, le=10)


class DatasetImportRequest(BaseModel):
    format: str = Field(default="json", pattern="^(json|jsonl|csv)$")
    content: str = Field(..., min_length=2)


class DatasetReviewRequest(BaseModel):
    status: str = Field(..., pattern="^(approved|rejected|pending)$")


class CacheInvalidateRequest(BaseModel):
    namespace: str = Field(..., min_length=2, max_length=64)


class ModelPromoteRequest(BaseModel):
    model_id: str = Field(..., min_length=2, max_length=128)
    reason: str = Field(default="", max_length=300)


def verify_internal_api_key(
    x_interviewlm_key: str | None = Header(default=None),
) -> str:
    if not x_interviewlm_key or not hmac.compare_digest(x_interviewlm_key, settings.INTERNAL_API_KEY):
        raise HTTPException(status_code=401, detail="Thiếu hoặc sai X-InterviewLM-Key.")
    return "authenticated_service"


def create_interviewlm_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version="1.0.0",
        description="Independent AI Interview Engine with QLoRA fine-tuning pipeline, RAG, Rubric Evaluation & MLOps Admin.",
    )

    @app.middleware("http")
    async def attach_request_id(request: Request, call_next):
        req_id = request.headers.get("x-request-id") or f"ilm_{uuid.uuid4().hex[:10]}"
        request.state.request_id = req_id
        response = await call_next(request)
        response.headers["X-Request-ID"] = req_id
        return response

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["X-Request-ID"],
    )

    @app.exception_handler(Exception)
    async def safe_error_handler(request: Request, exc: Exception):
        req_id = getattr(request.state, "request_id", "unknown")
        return JSONResponse(
            status_code=500,
            content=StandardAPIResponse(
                success=False,
                request_id=req_id,
                message="Lỗi xử lý nội bộ tại InterviewLM AI Engine. Vui lòng thử lại hoặc cung cấp Request ID cho quản trị viên.",
                error_code="INTERNAL_ENGINE_ERROR",
            ).model_dump(),
        )

    def _ok(request: Request, data: Any, message: str | None = None) -> dict[str, Any]:
        return StandardAPIResponse(
            success=True,
            request_id=getattr(request.state, "request_id", ""),
            data=data,
            message=message,
            meta={"inference_is_mock": settings.INFERENCE_PROVIDER == "mock_local_dev"},
        ).model_dump()

    @app.get("/health")
    def health(request: Request):
        return _ok(
            request,
            {
                "status": "healthy",
                "environment": settings.ENVIRONMENT,
                "inference": inference_gateway.health(),
                "cache": cache_manager.get_stats(),
                "queue_backend": queue_manager.get_overview()["backend_mode"],
            },
        )

    @app.get("/metrics", response_class=PlainTextResponse)
    def prometheus_metrics():
        return telemetry.export_prometheus_text()

    # --- Core AI Engine APIs ---
    @app.post("/v1/cv/parse", dependencies=[Depends(verify_internal_api_key)])
    def parse_cv(payload: CVParseRequest, request: Request):
        res = cv_engine.parse_text(
            cv_text=payload.cv_text,
            document_id=payload.document_id,
            request_id=request.state.request_id,
        )
        return _ok(request, res.model_dump())

    @app.post("/v1/cv/analyze", dependencies=[Depends(verify_internal_api_key)])
    def analyze_cv(payload: CVAnalyzeRequest, request: Request):
        res = cv_engine.analyze_cv_against_jd(
            cv_text=payload.cv_text,
            jd_text=payload.jd_text,
            user_id=payload.user_id,
            request_id=request.state.request_id,
        )
        return _ok(request, res.model_dump())

    @app.post("/v1/jd/analyze", dependencies=[Depends(verify_internal_api_key)])
    def analyze_jd(payload: JDAnalyzeRequest, request: Request):
        res = jd_engine.analyze(
            jd_text=payload.jd_text,
            title_hint=payload.title_hint,
            request_id=request.state.request_id,
        )
        return _ok(request, res.model_dump())

    @app.post("/v1/interview/sessions", dependencies=[Depends(verify_internal_api_key)])
    def create_session(payload: CreateSessionRequest, request: Request):
        session = interview_fsm.create_session(
            user_id=payload.user_id,
            industry=payload.industry,
            target_role=payload.target_role,
            level=payload.experience_level,
            skills=payload.skills,
            missing_skills=payload.missing_skills,
            max_questions=payload.max_questions,
            request_id=request.state.request_id,
        )
        return _ok(request, session)

    @app.get("/v1/interview/sessions/{session_id}", dependencies=[Depends(verify_internal_api_key)])
    def get_session(session_id: str, request: Request, user_id: str = Query(...)):
        try:
            return _ok(request, interview_fsm.get_session(session_id, user_id))
        except KeyError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc

    @app.post("/v1/interview/sessions/{session_id}/answers", dependencies=[Depends(verify_internal_api_key)])
    def submit_answer(session_id: str, payload: SubmitAnswerRequest, request: Request):
        try:
            res = interview_fsm.submit_answer(
                session_id=session_id,
                user_id=payload.user_id,
                question_id=payload.question_id,
                answer_text=payload.answer_text,
                request_id=request.state.request_id,
            )
            if res.get("report"):
                memory_manager.record_session_outcome(
                    user_id=payload.user_id,
                    target_role=res["report"]["target_role"],
                    overall_score=res["report"]["overall_score_100"],
                    competencies=res["report"]["covered_competencies"],
                    improvement_areas=res["report"]["improvement_areas"],
                )
            return _ok(request, res)
        except KeyError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/v1/interview/sessions/{session_id}/finish", dependencies=[Depends(verify_internal_api_key)])
    def finish_session(session_id: str, request: Request, user_id: str = Query(...)):
        try:
            report = interview_fsm.finish_session(session_id, user_id)
            return _ok(request, report)
        except KeyError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc

    # --- RAG & Memory APIs ---
    @app.get("/v1/rag/documents", dependencies=[Depends(verify_internal_api_key)])
    def list_kb_docs(request: Request):
        return _ok(request, {"items": knowledge_base.list_documents()})

    @app.post("/v1/rag/documents", dependencies=[Depends(verify_internal_api_key)])
    def ingest_kb_doc(payload: RagIngestRequest, request: Request):
        doc = knowledge_base.ingest_document(
            title=payload.title,
            category=payload.category,
            industry=payload.industry,
            content=payload.content,
            source=payload.source,
        )
        return _ok(request, doc)

    @app.post("/v1/rag/retrieve", dependencies=[Depends(verify_internal_api_key)])
    def retrieve_kb(payload: RagRetrieveRequest, request: Request):
        return _ok(
            request,
            knowledge_base.retrieve(
                query=payload.query,
                industry=payload.industry,
                category=payload.category,
                top_k=payload.top_k,
            ),
        )

    # --- AI Administration Center APIs ---
    @app.get("/v1/admin/overview", dependencies=[Depends(verify_internal_api_key)])
    def admin_overview(request: Request):
        return _ok(
            request,
            {
                "inference": inference_gateway.health(),
                "telemetry": telemetry.get_summary(),
                "cache": cache_manager.get_stats(),
                "queues": queue_manager.get_overview(),
                "models": model_registry.get_overview(),
                "datasets": dataset_manager.get_summary(),
                "training": training_manager.list_jobs(),
                "prompts": prompt_registry.list_prompts(),
                "rubrics": rubric_registry.list_rubrics(),
                "knowledge_base": {"documents": knowledge_base.list_documents()},
            },
        )

    @app.post("/v1/admin/models/promote", dependencies=[Depends(verify_internal_api_key)])
    def promote_model(payload: ModelPromoteRequest, request: Request):
        try:
            active = model_registry.promote_model(model_id=payload.model_id, actor="admin", reason=payload.reason)
            return _ok(request, active)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/v1/admin/models/rollback", dependencies=[Depends(verify_internal_api_key)])
    def rollback_model(request: Request):
        try:
            active = model_registry.rollback_deployment(actor="admin", reason="Admin rollback")
            return _ok(request, active)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/v1/admin/datasets/import", dependencies=[Depends(verify_internal_api_key)])
    def import_dataset(payload: DatasetImportRequest, request: Request):
        try:
            res = dataset_manager.import_raw_text(fmt=payload.format, content=payload.content, actor="admin")
            return _ok(request, res)
        except Exception as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.patch("/v1/admin/datasets/{sample_id}/review", dependencies=[Depends(verify_internal_api_key)])
    def review_sample(sample_id: str, payload: DatasetReviewRequest, request: Request):
        try:
            return _ok(request, dataset_manager.review_sample(sample_id=sample_id, status=payload.status, actor="admin"))
        except (KeyError, ValueError) as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.get("/v1/admin/datasets/export", response_class=PlainTextResponse, dependencies=[Depends(verify_internal_api_key)])
    def export_dataset(only_approved: bool = True, split: str | None = None):
        return dataset_manager.export_hf_jsonl(only_approved=only_approved, split=split)

    @app.post("/v1/admin/training/jobs", dependencies=[Depends(verify_internal_api_key)])
    def create_train_job(payload: QLoRATrainingConfig, request: Request):
        job = training_manager.create_training_job(config=payload, actor="admin")
        return _ok(request, job)

    @app.post("/v1/admin/evaluation/run", dependencies=[Depends(verify_internal_api_key)])
    def run_eval_lab(request: Request):
        return _ok(request, evaluation_lab.run_full_suite())

    @app.post("/v1/admin/cache/invalidate", dependencies=[Depends(verify_internal_api_key)])
    def invalidate_cache(payload: CacheInvalidateRequest, request: Request):
        try:
            removed = cache_manager.invalidate_namespace(payload.namespace)
            telemetry.record_audit(actor="admin", action="invalidate_cache", target=payload.namespace, metadata={"removed": removed})
            return _ok(request, {"namespace": payload.namespace, "removed_keys": removed})
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    return app


app = create_interviewlm_app()
