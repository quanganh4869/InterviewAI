from __future__ import annotations

import sys
from pathlib import Path
from typing import Annotated

from core.common.api_response import ApiResponse
from core.decorators.api_version import version as api_version
from core.dependencies.rbac import require_role
from core.enums.user_enum import UserRole
from db.models.users import User
from fastapi import APIRouter, Depends, Security
from fastapi.security import HTTPBearer
from pydantic import BaseModel, Field

# Make workspace root importable so chat-backend can securely bridge to InterviewLM
REPO_ROOT = Path(__file__).resolve().parents[4]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from interviewlm.cache.cache_manager import cache_manager
from interviewlm.datasets.manager import dataset_manager
from interviewlm.inference.engine import inference_gateway
from interviewlm.knowledge_base.rag_engine import knowledge_base
from interviewlm.models.registry import model_registry
from interviewlm.monitoring.telemetry import telemetry
from interviewlm.prompts.registry import prompt_registry
from interviewlm.queue.queue_manager import queue_manager
from interviewlm.rubrics.registry import rubric_registry
from interviewlm.training.evaluator import evaluation_lab
from interviewlm.training.trainer import QLoRATrainingConfig, training_manager

bearer_scheme = HTTPBearer(auto_error=False)
router = APIRouter(dependencies=[Security(bearer_scheme)])
AdminDep = Annotated[User, Depends(require_role([UserRole.ADMIN]))]


class CacheInvalidateBody(BaseModel):
    namespace: str = Field(..., min_length=2, max_length=64)


class ModelPromoteBody(BaseModel):
    model_id: str = Field(..., min_length=2, max_length=128)
    reason: str = Field(default="", max_length=300)


class DatasetReviewBody(BaseModel):
    status: str = Field(..., pattern="^(approved|rejected|pending)$")


@router.get("/overview")
@api_version(1, 0)
async def get_ai_engine_overview(_: AdminDep):
    return ApiResponse.success(
        data={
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
        }
    )


@router.post("/evaluation/run")
@api_version(1, 0)
async def run_ai_evaluation(_: AdminDep):
    return ApiResponse.success(data=evaluation_lab.run_full_suite())


@router.post("/training/jobs")
@api_version(1, 0)
async def create_ai_training_job(payload: QLoRATrainingConfig, admin_user: AdminDep):
    job = training_manager.create_training_job(
        config=payload,
        actor=getattr(admin_user, "email", f"admin#{admin_user.id}"),
    )
    return ApiResponse.success(data=job)


@router.post("/models/promote")
@api_version(1, 0)
async def promote_ai_model(payload: ModelPromoteBody, admin_user: AdminDep):
    try:
        active = model_registry.promote_model(
            model_id=payload.model_id,
            actor=getattr(admin_user, "email", "admin"),
            reason=payload.reason,
        )
        return ApiResponse.success(data=active)
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)


@router.post("/models/rollback")
@api_version(1, 0)
async def rollback_ai_model(admin_user: AdminDep):
    try:
        active = model_registry.rollback_deployment(
            actor=getattr(admin_user, "email", "admin"),
            reason="Admin rollback",
        )
        return ApiResponse.success(data=active)
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)


@router.patch("/datasets/{sample_id}/review")
@api_version(1, 0)
async def review_ai_dataset_sample(sample_id: str, payload: DatasetReviewBody, admin_user: AdminDep):
    try:
        updated = dataset_manager.review_sample(
            sample_id=sample_id,
            status=payload.status,
            actor=getattr(admin_user, "email", "admin"),
        )
        return ApiResponse.success(data=updated)
    except (KeyError, ValueError) as exc:
        return ApiResponse.error(message=str(exc), status_code=400)


@router.post("/cache/invalidate")
@api_version(1, 0)
async def invalidate_ai_cache(payload: CacheInvalidateBody, admin_user: AdminDep):
    try:
        removed = cache_manager.invalidate_namespace(payload.namespace)
        telemetry.record_audit(
            actor=getattr(admin_user, "email", "admin"),
            action="invalidate_cache",
            target=payload.namespace,
            metadata={"removed": removed},
        )
        return ApiResponse.success(data={"namespace": payload.namespace, "removed_keys": removed})
    except ValueError as exc:
        return ApiResponse.error(message=str(exc), status_code=400)
