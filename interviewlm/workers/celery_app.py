"""
Celery Worker Definition for Production Distributed Queues.
Separates inference, embedding, document, evaluation, and training queues
so heavy training/OCR jobs never starve interactive interview inference.
"""
from __future__ import annotations

from interviewlm.config import settings


def create_celery_app():
    try:
        from celery import Celery  # type: ignore
    except ImportError as exc:
        raise RuntimeError(
            "Celery chưa được cài đặt trên môi trường này. Cài `celery[redis]` để chạy distributed worker."
        ) from exc

    broker = settings.CELERY_BROKER_URL or "redis://localhost:6379/1"
    backend = settings.CELERY_RESULT_BACKEND or "redis://localhost:6379/2"
    app = Celery("interviewlm", broker=broker, backend=backend)
    app.conf.update(
        task_serializer="json",
        result_serializer="json",
        accept_content=["json"],
        task_acks_late=True,
        worker_prefetch_multiplier=1,
        task_routes={
            "interviewlm.tasks.inference.*": {"queue": "inference"},
            "interviewlm.tasks.embedding.*": {"queue": "embedding"},
            "interviewlm.tasks.document.*": {"queue": "document"},
            "interviewlm.tasks.evaluation.*": {"queue": "evaluation"},
            "interviewlm.tasks.training.*": {"queue": "training"},
        },
    )
    return app
