from typing import Annotated

from core.common.api_response import ApiResponse
from core.decorators.api_version import version as api_version
from core.dependencies.rbac import require_role
from core.enums.user_enum import UserRole
from db.models.users import User
from fastapi import APIRouter, Depends, Security
from fastapi.security import HTTPBearer
from pydantic import BaseModel, Field
from services.hr_workspace_service import hr_workspace_store

bearer_scheme = HTTPBearer(auto_error=False)
router = APIRouter(dependencies=[Security(bearer_scheme)])

HrDep = Annotated[User, Depends(require_role([UserRole.HR, UserRole.ADMIN]))]


class EmailTemplateCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    subject: str = Field(default="", max_length=255)
    body: str = Field(default="", max_length=4000)


class EmailTemplateUpdateRequest(BaseModel):
    name: str | None = Field(default=None, max_length=120)
    subject: str | None = Field(default=None, max_length=255)
    body: str | None = Field(default=None, max_length=4000)


class PipelineStageUpdateRequest(BaseModel):
    stage: str = Field(..., min_length=2, max_length=32)
    note: str = Field(default="", max_length=1000)


@router.get("/email-templates")
@api_version(1, 0)
async def list_hr_email_templates(user: HrDep):
    items = hr_workspace_store.list_templates(user.id)
    return ApiResponse.success(data={"items": items, "total": len(items)})


@router.post("/email-templates")
@api_version(1, 0)
async def create_hr_email_template(payload: EmailTemplateCreateRequest, user: HrDep):
    try:
        created = hr_workspace_store.create_template(
            user.id,
            name=payload.name,
            subject=payload.subject,
            body=payload.body,
        )
        return ApiResponse.success(data=created, message="Đã tạo mẫu email mới.")
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)


@router.put("/email-templates/{template_id}")
@api_version(1, 0)
async def update_hr_email_template(
    template_id: str,
    payload: EmailTemplateUpdateRequest,
    user: HrDep,
):
    updated = hr_workspace_store.update_template(
        user.id,
        template_id,
        name=payload.name,
        subject=payload.subject,
        body=payload.body,
    )
    if not updated:
        return ApiResponse.error(message="Không tìm thấy mẫu email.", status_code=404)
    return ApiResponse.success(data=updated, message="Đã lưu mẫu email tuyển dụng.")


@router.delete("/email-templates/{template_id}")
@api_version(1, 0)
async def delete_hr_email_template(template_id: str, user: HrDep):
    if not hr_workspace_store.delete_template(user.id, template_id):
        return ApiResponse.error(message="Không tìm thấy mẫu email.", status_code=404)
    return ApiResponse.success(data={"deleted": True, "template_id": template_id})


@router.post("/email-templates/reset")
@api_version(1, 0)
async def reset_hr_email_templates(user: HrDep):
    items = hr_workspace_store.reset_templates(user.id)
    return ApiResponse.success(
        data={"items": items, "total": len(items)},
        message="Đã khôi phục mẫu email mặc định.",
    )


@router.get("/pipeline/stages")
@api_version(1, 0)
async def list_hr_pipeline_stages(_: HrDep):
    return ApiResponse.success(data={"stages": hr_workspace_store.list_pipeline_stages()})


@router.patch("/pipeline/{session_id}/stage")
@api_version(1, 0)
async def update_hr_pipeline_stage(
    session_id: str,
    payload: PipelineStageUpdateRequest,
    user: HrDep,
):
    try:
        updated = hr_workspace_store.set_pipeline_stage(
            session_id=session_id,
            stage=payload.stage,
            note=payload.note,
            actor_email=getattr(user, "email", f"hr#{user.id}"),
        )
        return ApiResponse.success(data=updated, message="Đã cập nhật giai đoạn tuyển dụng.")
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)
