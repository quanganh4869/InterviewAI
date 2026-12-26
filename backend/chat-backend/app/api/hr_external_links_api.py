from typing import Annotated

from core.common.api_response import ApiResponse
from core.decorators.api_version import version as api_version
from core.dependencies.rbac import require_role
from core.enums.user_enum import UserRole
from db.models.users import User
from fastapi import APIRouter, Depends, Query, Security
from fastapi.security import HTTPBearer
from pydantic import BaseModel, Field
from services.hr_external_links import SUPPORTED_PLATFORMS, hr_external_links

bearer_scheme = HTTPBearer(auto_error=False)
router = APIRouter(dependencies=[Security(bearer_scheme)])

HrDep = Annotated[User, Depends(require_role([UserRole.HR, UserRole.ADMIN]))]


class ExternalLinkCreateRequest(BaseModel):
    job_posting_id: int | None = None
    job_posting_title: str = Field(default="", max_length=200)
    platform: str | None = Field(default=None, max_length=32)
    post_url: str = Field(..., min_length=8, max_length=1000)
    post_title: str = Field(default="", max_length=200)
    auto_send_test_link: bool = True
    auto_reply_template: str = Field(default="", max_length=1000)


class ExternalLinkUpdateRequest(BaseModel):
    job_posting_id: int | None = None
    job_posting_title: str | None = Field(default=None, max_length=200)
    platform: str | None = Field(default=None, max_length=32)
    post_url: str | None = Field(default=None, min_length=8, max_length=1000)
    post_title: str | None = Field(default=None, max_length=200)
    auto_send_test_link: bool | None = None
    auto_reply_template: str | None = Field(default=None, max_length=1000)
    status: str | None = Field(default=None, pattern="^(active|paused)$")


@router.get("")
@api_version(1, 0)
async def list_external_links(
    _: HrDep,
    platform: str = Query(default="all"),
    job_posting_id: int | None = Query(default=None),
    search: str = Query(default=""),
):
    items = hr_external_links.list_links(
        platform=platform,
        job_posting_id=job_posting_id,
        search=search,
    )
    return ApiResponse.success(
        data={
            "items": items,
            "total": len(items),
            "platforms": [
                {"key": key, "label": meta["label"]}
                for key, meta in SUPPORTED_PLATFORMS.items()
            ],
        }
    )


@router.post("")
@api_version(1, 0)
async def create_external_link(
    hr_user: HrDep,
    payload: ExternalLinkCreateRequest,
):
    try:
        record = hr_external_links.create_link(
            job_posting_id=payload.job_posting_id,
            job_posting_title=payload.job_posting_title,
            post_url=payload.post_url,
            platform=payload.platform,
            post_title=payload.post_title,
            auto_send_test_link=payload.auto_send_test_link,
            auto_reply_template=payload.auto_reply_template,
            hr_email=getattr(hr_user, "email", "hr"),
        )
        return ApiResponse.success(data=record)
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)


@router.patch("/{link_id}")
@api_version(1, 0)
async def update_external_link(
    link_id: str,
    _: HrDep,
    payload: ExternalLinkUpdateRequest,
):
    try:
        updated = hr_external_links.update_link(
            link_id,
            post_url=payload.post_url,
            platform=payload.platform,
            post_title=payload.post_title,
            job_posting_id=payload.job_posting_id,
            job_posting_title=payload.job_posting_title,
            auto_send_test_link=payload.auto_send_test_link,
            auto_reply_template=payload.auto_reply_template,
            status=payload.status,
        )
        if not updated:
            return ApiResponse.error(message="Không tìm thấy liên kết bài đăng.", status_code=404)
        return ApiResponse.success(data=updated)
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)


@router.delete("/{link_id}")
@api_version(1, 0)
async def delete_external_link(
    link_id: str,
    _: HrDep,
):
    if not hr_external_links.delete_link(link_id):
        return ApiResponse.error(message="Không tìm thấy liên kết bài đăng.", status_code=404)
    return ApiResponse.success(data={"deleted": True, "link_id": link_id})
