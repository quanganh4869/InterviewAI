from configuration.settings import configuration
from core.common.api_response import ApiResponse
from fastapi import APIRouter, Request

router = APIRouter()


@router.get("/health")
async def health_check(request: Request):  # noqa: ASYNC124
    db_connected = bool(getattr(request.app.state, "db_connected", False))
    return ApiResponse.success(
        data={
            "status": "OK" if db_connected else "DEGRADED",
            "db_connected": db_connected,
            "environment": configuration.ENVIRONMENT,
        }
    )
