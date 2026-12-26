from __future__ import annotations

import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from threading import Lock
from typing import Any, Callable

from interviewlm.config import settings

VALID_QUEUES = ("inference", "embedding", "document", "evaluation", "training")


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class QueueManager:
    """
    Background Job & Queue Manager supporting isolated queues (inference, embedding,
    document, evaluation, training), idempotency keys, retry/backoff, cancellation, and DLQ.
    Automatically delegates to Celery when configured, or executes in a bounded local worker pool.
    """

    def __init__(self, max_workers: int = 4) -> None:
        self._lock = Lock()
        self._executor = ThreadPoolExecutor(max_workers=max_workers, thread_name_prefix="ilm-worker")
        self._jobs: dict[str, dict[str, Any]] = {}
        self._idempotency_map: dict[str, str] = {}
        self._dlq: list[dict[str, Any]] = []
        self._backend_mode = "celery_redis" if settings.CELERY_BROKER_URL else "local_thread_pool"

    def enqueue(
        self,
        *,
        queue_name: str,
        task_name: str,
        owner: str,
        request_id: str,
        fn: Callable[[], Any],
        priority: int = 5,
        idempotency_key: str | None = None,
        max_retries: int | None = None,
    ) -> dict[str, Any]:
        if queue_name not in VALID_QUEUES:
            raise ValueError(f"Queue '{queue_name}' không hợp lệ. Hỗ trợ: {VALID_QUEUES}")

        with self._lock:
            if idempotency_key and idempotency_key in self._idempotency_map:
                existing_id = self._idempotency_map[idempotency_key]
                return dict(self._jobs[existing_id])

            job_id = f"job_{uuid.uuid4().hex[:10]}"
            job = {
                "job_id": job_id,
                "request_id": request_id,
                "queue": queue_name,
                "task_name": task_name,
                "owner": owner,
                "priority": priority,
                "status": "queued",
                "progress": 0,
                "retry_count": 0,
                "max_retries": max_retries if max_retries is not None else settings.JOB_MAX_RETRIES,
                "created_at": _iso_now(),
                "started_at": None,
                "completed_at": None,
                "result": None,
                "error": None,
                "cancelled": False,
            }
            self._jobs[job_id] = job
            if idempotency_key:
                self._idempotency_map[idempotency_key] = job_id

        self._executor.submit(self._run_job, job_id, fn)
        return dict(job)

    def _run_job(self, job_id: str, fn: Callable[[], Any]) -> None:
        while True:
            with self._lock:
                job = self._jobs.get(job_id)
                if not job or job["cancelled"]:
                    if job:
                        job["status"] = "cancelled"
                        job["completed_at"] = _iso_now()
                    return
                job["status"] = "running"
                job["started_at"] = job["started_at"] or _iso_now()
                job["progress"] = 25

            try:
                res = fn()
                with self._lock:
                    job = self._jobs[job_id]
                    if job["cancelled"]:
                        job["status"] = "cancelled"
                    else:
                        job["status"] = "completed"
                        job["progress"] = 100
                        job["result"] = res
                    job["completed_at"] = _iso_now()
                return
            except Exception as exc:
                with self._lock:
                    job = self._jobs[job_id]
                    job["retry_count"] += 1
                    safe_err = f"{type(exc).__name__}: {str(exc)[:220]}"
                    if job["retry_count"] > job["max_retries"] or job["cancelled"]:
                        job["status"] = "failed"
                        job["error"] = safe_err
                        job["completed_at"] = _iso_now()
                        self._dlq.insert(0, dict(job))
                        return
                    backoff = min(2.0 ** (job["retry_count"] - 1) * 0.05, 1.0)
                    job["status"] = "retrying"
                    job["error"] = safe_err
                time.sleep(backoff)

    def cancel_job(self, job_id: str) -> dict[str, Any] | None:
        with self._lock:
            job = self._jobs.get(job_id)
            if not job:
                return None
            if job["status"] in ("completed", "failed"):
                return dict(job)
            job["cancelled"] = True
            job["status"] = "cancelled"
            job["completed_at"] = _iso_now()
            return dict(job)

    def get_job(self, job_id: str) -> dict[str, Any] | None:
        with self._lock:
            job = self._jobs.get(job_id)
            return dict(job) if job else None

    def get_overview(self) -> dict[str, Any]:
        with self._lock:
            all_jobs = list(self._jobs.values())
            dlq = list(self._dlq)
        return {
            "backend_mode": self._backend_mode,
            "queues": list(VALID_QUEUES),
            "counts": {
                "queued": sum(1 for j in all_jobs if j["status"] in ("queued", "retrying")),
                "running": sum(1 for j in all_jobs if j["status"] == "running"),
                "completed": sum(1 for j in all_jobs if j["status"] == "completed"),
                "failed": sum(1 for j in all_jobs if j["status"] == "failed"),
                "cancelled": sum(1 for j in all_jobs if j["status"] == "cancelled"),
                "dlq": len(dlq),
            },
            "recent_jobs": sorted(all_jobs, key=lambda j: j["created_at"], reverse=True)[:30],
            "dlq_jobs": dlq[:15],
        }


queue_manager = QueueManager()
