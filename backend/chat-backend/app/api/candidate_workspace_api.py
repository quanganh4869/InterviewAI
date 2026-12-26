from typing import Annotated

from core.common.api_response import ApiResponse
from core.decorators.api_version import version as api_version
from core.dependencies.rbac import require_role
from core.enums.user_enum import UserRole
from db.models.users import User
from fastapi import APIRouter, Depends, Security
from fastapi.security import HTTPBearer
from pydantic import BaseModel, Field
from services.candidate_workspace_service import candidate_workspace_store

bearer_scheme = HTTPBearer(auto_error=False)
router = APIRouter(dependencies=[Security(bearer_scheme)])

AnyUserDep = Annotated[User, Depends(require_role([UserRole.USER, UserRole.HR, UserRole.ADMIN]))]


class CompetencyProfileUpdateRequest(BaseModel):
    industry_id: str = Field(default="it-software", max_length=64)
    target_role: str = Field(default="", max_length=200)
    experience_level: str = Field(default="junior", max_length=64)
    years_of_experience: str = Field(default="", max_length=32)
    education: str = Field(default="", max_length=300)
    hard_skills: str = Field(default="", max_length=1000)
    soft_skills: str = Field(default="", max_length=1000)
    languages: str = Field(default="Tiếng Việt", max_length=300)
    certifications: str = Field(default="", max_length=1000)
    career_goal: str = Field(default="", max_length=1500)


@router.get("/saved-jobs")
@api_version(1, 0)
async def list_saved_jobs(user: AnyUserDep):
    return ApiResponse.success(data=candidate_workspace_store.list_saved_jobs(user.id))


@router.post("/saved-jobs/{job_posting_id}")
@api_version(1, 0)
async def save_job(job_posting_id: str, user: AnyUserDep):
    try:
        return ApiResponse.success(
            data=candidate_workspace_store.save_job(user.id, job_posting_id),
            message="Đã lưu công việc vào danh sách quan tâm.",
        )
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)


@router.delete("/saved-jobs/{job_posting_id}")
@api_version(1, 0)
async def unsave_job(job_posting_id: str, user: AnyUserDep):
    return ApiResponse.success(
        data=candidate_workspace_store.unsave_job(user.id, job_posting_id),
        message="Đã bỏ lưu công việc.",
    )


@router.get("/competency-profile")
@api_version(1, 0)
async def get_competency_profile(user: AnyUserDep):
    return ApiResponse.success(data=candidate_workspace_store.get_competency_profile(user.id))


@router.put("/competency-profile")
@api_version(1, 0)
async def upsert_competency_profile(
    payload: CompetencyProfileUpdateRequest,
    user: AnyUserDep,
):
    saved = candidate_workspace_store.upsert_competency_profile(
        user.id,
        payload.model_dump(),
    )
    return ApiResponse.success(
        data=saved,
        message="Đã lưu hồ sơ năng lực cá nhân.",
    )
