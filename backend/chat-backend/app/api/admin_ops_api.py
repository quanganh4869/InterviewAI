from typing import Annotated

from core.common.api_response import ApiResponse
from core.decorators.api_version import version as api_version
from core.dependencies.rbac import require_role
from core.enums.user_enum import UserRole
from db.models.users import User
from fastapi import APIRouter, Depends, Query, Request, Security
from fastapi.security import HTTPBearer
from pydantic import BaseModel, Field
from services.ops_telemetry import extract_trusted_client_ip, ops_telemetry

bearer_scheme = HTTPBearer(auto_error=False)
router = APIRouter(dependencies=[Security(bearer_scheme)])

AdminDep = Annotated[User, Depends(require_role([UserRole.ADMIN]))]


class IpRuleCreateRequest(BaseModel):
    target: str = Field(..., min_length=3, max_length=64)
    rule_type: str = Field(default="deny", pattern="^(allow|deny)$")
    reason: str = Field(default="", max_length=255)
    expires_in_minutes: int | None = Field(default=None, ge=1, le=525600)


class MaintenanceUpdateRequest(BaseModel):
    enabled: bool | None = None
    announcement_active: bool | None = None
    message: str | None = Field(default=None, max_length=500)
    scheduled_start: str | None = Field(default=None, max_length=64)
    scheduled_end: str | None = Field(default=None, max_length=64)
    clear_schedule: bool = False


class FeatureFlagUpdateRequest(BaseModel):
    key: str = Field(..., min_length=2, max_length=64)
    enabled: bool


@router.get("/overview")
@api_version(1, 0)
async def get_ops_overview(
    _: AdminDep,
    window: str = Query(default="1h", pattern="^(15m|1h|6h|24h|7d|30d)$"),
):
    return ApiResponse.success(data=ops_telemetry.get_overview(window=window))


@router.get("/logs")
@api_version(1, 0)
async def get_ops_logs(
    _: AdminDep,
    search: str = Query(default=""),
    level: str = Query(default=""),
    ip: str = Query(default=""),
    endpoint: str = Query(default=""),
    status_code: int | None = Query(default=None),
    request_id: str = Query(default=""),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=200),
):
    data = ops_telemetry.query_logs(
        search=search,
        level=level,
        ip=ip,
        endpoint=endpoint,
        status_code=status_code,
        request_id=request_id,
        page=page,
        page_size=page_size,
    )
    return ApiResponse.success(data=data)


@router.get("/users/{user_id}/logs")
@api_version(1, 0)
async def get_user_ops_logs(
    user_id: str,
    _: AdminDep,
    email: str = Query(default=""),
    search: str = Query(default=""),
    level: str = Query(default=""),
    category: str = Query(default=""),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=200),
):
    data = ops_telemetry.get_user_logs(
        user_id=user_id,
        user_email=email,
        search=search,
        level=level,
        category=category,
        page=page,
        page_size=page_size,
    )
    return ApiResponse.success(data=data)


@router.delete("/users/{user_id}/logs/{log_id}")
@api_version(1, 0)
async def delete_single_user_log(
    user_id: str,
    log_id: str,
    admin_user: AdminDep,
    email: str = Query(default=""),
):
    deleted = ops_telemetry.delete_user_log(
        log_id=log_id,
        user_id=user_id,
        user_email=email,
        actor_email=getattr(admin_user, "email", "admin"),
    )
    if not deleted:
        return ApiResponse.error(message="Không tìm thấy bản ghi log của người dùng này.", status_code=404)
    return ApiResponse.success(data={"deleted": True, "log_id": log_id})


@router.delete("/users/{user_id}/logs")
@api_version(1, 0)
async def clear_all_user_logs(
    user_id: str,
    admin_user: AdminDep,
    email: str = Query(default=""),
    reason: str = Query(default="Quản trị viên dọn dẹp log người dùng"),
):
    deleted_count = ops_telemetry.clear_user_logs(
        user_id=user_id,
        user_email=email,
        actor_email=getattr(admin_user, "email", "admin"),
        reason=reason,
    )
    return ApiResponse.success(data={"deleted_count": deleted_count, "user_id": user_id})


@router.get("/ips")
@api_version(1, 0)
async def list_tracked_ips(
    _: AdminDep,
    search: str = Query(default=""),
    status: str = Query(default="all"),
):
    return ApiResponse.success(
        data={"items": ops_telemetry.list_ips(search=search, status=status)}
    )


@router.get("/ip-rules")
@api_version(1, 0)
async def list_ip_rules(_: AdminDep):
    return ApiResponse.success(data={"items": ops_telemetry.list_ip_rules()})


@router.post("/ip-rules")
@api_version(1, 0)
async def create_ip_rule(
    admin_user: AdminDep,
    request: Request,
    payload: IpRuleCreateRequest,
):
    actor_ip = extract_trusted_client_ip(
        request.client.host if request.client else "unknown",
        request.headers.get("x-forwarded-for"),
    )
    try:
        rule = ops_telemetry.add_ip_rule(
            target=payload.target,
            rule_type=payload.rule_type,
            reason=payload.reason,
            actor_email=getattr(admin_user, "email", "admin"),
            actor_ip=actor_ip,
            expires_in_minutes=payload.expires_in_minutes,
        )
        return ApiResponse.success(data=rule)
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)


@router.delete("/ip-rules/{rule_id}")
@api_version(1, 0)
async def delete_ip_rule(
    rule_id: str,
    admin_user: AdminDep,
):
    removed = ops_telemetry.remove_ip_rule(
        rule_id=rule_id,
        actor_email=getattr(admin_user, "email", "admin"),
    )
    if not removed:
        return ApiResponse.error(message="Không tìm thấy quy tắc IP.", status_code=404)
    return ApiResponse.success(data={"deleted": True, "rule_id": rule_id})


@router.get("/audit-logs")
@api_version(1, 0)
async def get_audit_logs(
    _: AdminDep,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=200),
):
    return ApiResponse.success(data=ops_telemetry.list_audit_logs(page=page, page_size=page_size))


@router.get("/maintenance/status")
@api_version(1, 0)
async def get_public_maintenance_status():
    """Public/user-readable endpoint returning current maintenance banner and schedule."""
    state = ops_telemetry.get_maintenance()
    return ApiResponse.success(
        data={
            "enabled": state.get("enabled", False),
            "announcement_active": state.get("announcement_active", False),
            "message": state.get("message"),
            "scheduled_start": state.get("scheduled_start"),
            "scheduled_end": state.get("scheduled_end"),
            "updated_at": state.get("updated_at"),
        }
    )


@router.post("/maintenance")
@api_version(1, 0)
async def update_maintenance(
    admin_user: AdminDep,
    payload: MaintenanceUpdateRequest,
):
    try:
        state = ops_telemetry.set_maintenance(
            enabled=payload.enabled,
            announcement_active=payload.announcement_active,
            message=payload.message,
            scheduled_start=payload.scheduled_start,
            scheduled_end=payload.scheduled_end,
            clear_schedule=payload.clear_schedule,
            actor=getattr(admin_user, "email", "admin"),
        )
        return ApiResponse.success(data=state)
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)


@router.post("/feature-flags")
@api_version(1, 0)
async def update_feature_flag(
    admin_user: AdminDep,
    payload: FeatureFlagUpdateRequest,
):
    try:
        flags = ops_telemetry.set_feature_flag(
            key=payload.key,
            enabled=payload.enabled,
            actor=getattr(admin_user, "email", "admin"),
        )
        return ApiResponse.success(data={"feature_flags": flags})
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)
