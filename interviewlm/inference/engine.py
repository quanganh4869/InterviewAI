from __future__ import annotations

import json
import threading
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from typing import Any

from interviewlm.config import settings
from interviewlm.schemas.domain import TaskType


@dataclass(frozen=True)
class SamplingProfile:
    temperature: float
    top_p: float
    max_tokens: int
    repetition_penalty: float = 1.05


TASK_SAMPLING_PROFILES: dict[TaskType, SamplingProfile] = {
    TaskType.CV_ANALYSIS: SamplingProfile(temperature=0.15, top_p=0.9, max_tokens=1024),
    TaskType.JD_ANALYSIS: SamplingProfile(temperature=0.15, top_p=0.9, max_tokens=1024),
    TaskType.ANSWER_EVAL: SamplingProfile(temperature=0.10, top_p=0.85, max_tokens=1024),
    TaskType.QUESTION_GEN: SamplingProfile(temperature=0.55, top_p=0.92, max_tokens=768),
    TaskType.FOLLOW_UP: SamplingProfile(temperature=0.45, top_p=0.9, max_tokens=512),
    TaskType.REPORT_SUMMARY: SamplingProfile(temperature=0.25, top_p=0.9, max_tokens=1024),
}


class CircuitBreaker:
    def __init__(self, failure_threshold: int = 3, recovery_seconds: float = 30.0) -> None:
        self._lock = threading.Lock()
        self._failures = 0
        self._open_until = 0.0
        self._threshold = failure_threshold
        self._recovery = recovery_seconds

    def allow(self) -> bool:
        with self._lock:
            return time.time() >= self._open_until

    def record_success(self) -> None:
        with self._lock:
            self._failures = 0
            self._open_until = 0.0

    def record_failure(self) -> None:
        with self._lock:
            self._failures += 1
            if self._failures >= self._threshold:
                self._open_until = time.time() + self._recovery

    def status(self) -> str:
        return "open" if not self.allow() else "closed"


class InferenceGateway:
    """
    Production Inference Gateway:
    - Primary: vLLM OpenAI-compatible HTTP endpoint (GPU server, continuous batching, prefix caching).
    - Local Dev (No GPU): Explicitly labeled MockInferenceProvider (`is_mock=True`) for deterministic testing.
    Includes concurrency semaphore, timeout enforcement, and circuit breaker.
    """

    def __init__(self) -> None:
        self._semaphore = threading.BoundedSemaphore(settings.MAX_CONCURRENT_INFERENCES)
        self._breaker = CircuitBreaker()
        self._active_requests = 0
        self._lock = threading.Lock()

    def generate(
        self,
        *,
        task_type: TaskType,
        messages: list[dict[str, str]],
        model_id: str | None = None,
        json_mode: bool = True,
    ) -> dict[str, Any]:
        profile = TASK_SAMPLING_PROFILES.get(task_type, SamplingProfile(0.3, 0.9, 768))
        target_model = model_id or settings.BASE_MODEL_ID
        t0 = time.perf_counter()

        acquired = self._semaphore.acquire(timeout=5.0)
        if not acquired:
            raise RuntimeError("Hệ thống suy luận đang quá tải (concurrency limit reached).")

        with self._lock:
            self._active_requests += 1

        try:
            if settings.INFERENCE_PROVIDER == "vllm" and self._breaker.allow():
                try:
                    raw = self._call_vllm(
                        model=target_model,
                        messages=messages,
                        profile=profile,
                        json_mode=json_mode,
                    )
                    self._breaker.record_success()
                    return {
                        "text": raw["text"],
                        "input_tokens": raw["input_tokens"],
                        "output_tokens": raw["output_tokens"],
                        "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
                        "provider": "vllm",
                        "model_id": target_model,
                        "is_mock": False,
                    }
                except Exception as exc:
                    self._breaker.record_failure()
                    raise RuntimeError(f"vLLM inference failed: {exc}") from exc

            # Clearly labeled Mock provider for CPU-only local development & integration tests
            in_tokens = max(1, sum(len(m.get("content", "").split()) for m in messages))
            return {
                "text": json.dumps({"mode": "mock_local_dev", "task": task_type.value}, ensure_ascii=False),
                "input_tokens": in_tokens,
                "output_tokens": 24,
                "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
                "provider": "mock_local_dev",
                "model_id": f"{target_model} (mock-local-dev)",
                "is_mock": True,
                "mock_notice": "Chế độ Mock cục bộ (chưa kết nối GPU vLLM server) — chỉ dùng cho kiểm thử tích hợp.",
            }
        finally:
            with self._lock:
                self._active_requests -= 1
            self._semaphore.release()

    def _call_vllm(
        self,
        *,
        model: str,
        messages: list[dict[str, str]],
        profile: SamplingProfile,
        json_mode: bool,
    ) -> dict[str, Any]:
        url = f"{settings.VLLM_BASE_URL.rstrip('/')}/chat/completions"
        payload: dict[str, Any] = {
            "model": model,
            "messages": messages,
            "temperature": profile.temperature,
            "top_p": profile.top_p,
            "max_tokens": profile.max_tokens,
        }
        if json_mode:
            payload["response_format"] = {"type": "json_object"}

        headers = {"Content-Type": "application/json"}
        if settings.VLLM_API_KEY:
            headers["Authorization"] = f"Bearer {settings.VLLM_API_KEY}"

        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers=headers,
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=settings.INFERENCE_TIMEOUT_SECONDS) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        choice = data["choices"][0]["message"]["content"]
        usage = data.get("usage", {})
        return {
            "text": choice,
            "input_tokens": int(usage.get("prompt_tokens", 0)),
            "output_tokens": int(usage.get("completion_tokens", 0)),
        }

    def health(self) -> dict[str, Any]:
        return {
            "provider": settings.INFERENCE_PROVIDER,
            "is_mock": settings.INFERENCE_PROVIDER == "mock_local_dev",
            "base_model_id": settings.BASE_MODEL_ID,
            "vllm_base_url": settings.VLLM_BASE_URL,
            "circuit_breaker": self._breaker.status(),
            "active_requests": self._active_requests,
            "max_concurrency": settings.MAX_CONCURRENT_INFERENCES,
        }


inference_gateway = InferenceGateway()
