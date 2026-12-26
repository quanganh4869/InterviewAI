from typing import Annotated

from core.common.api_response import ApiResponse
from core.decorators.api_version import version as api_version
from core.dependencies.rbac import require_role
from core.enums.user_enum import UserRole
from db.models.users import User
from fastapi import APIRouter, Depends, Security
from fastapi.security import HTTPBearer
from pydantic import BaseModel
from services.industry_service import industry_catalog_store

bearer_scheme = HTTPBearer(auto_error=False)
router = APIRouter(dependencies=[Security(bearer_scheme)])

AdminDep = Annotated[User, Depends(require_role([UserRole.ADMIN]))]


class IndustryStatusUpdateRequest(BaseModel):
    enabled: bool


@router.get("")
@api_version(1, 0)
async def get_industry_catalog_state():
    """Public/authenticated endpoint returning active/disabled state for the industry catalog."""
    return ApiResponse.success(data=industry_catalog_store.get_catalog_state())


@router.patch("/{industry_id}/status")
@api_version(1, 0)
async def update_industry_status(
    industry_id: str,
    payload: IndustryStatusUpdateRequest,
    admin_user: AdminDep,
):
    try:
        updated = industry_catalog_store.set_industry_status(
            industry_id=industry_id,
            enabled=payload.enabled,
            actor_email=getattr(admin_user, "email", f"admin#{admin_user.id}"),
        )
        return ApiResponse.success(data=updated, message="Đã cập nhật trạng thái nhóm ngành.")
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)
