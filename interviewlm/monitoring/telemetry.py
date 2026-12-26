from __future__ import annotations

import math
import time
import uuid
from collections import Counter, deque
from datetime import datetime, timezone
from threading import Lock
from typing import Any

from interviewlm.security.guards import redact_pii


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _percentile(sorted_vals: list[float], p: float) -> float:
    if not sorted_vals:
        return 0.0
    idx = (len(sorted_vals) - 1) * (p / 100.0)
    lo, hi = math.floor(idx), math.ceil(idx)
    if lo == hi:
        return round(sorted_vals[lo], 2)
    return round(sorted_vals[lo] + (sorted_vals[hi] - sorted_vals[lo]) * (idx - lo), 2)


class TelemetryCollector:
    """Structured AI Request, Security Event, Audit Log & Metrics Collector (Prometheus-compatible)."""

    def __init__(self, max_events: int = 3000) -> None:
        self._lock = Lock()
        self._started_at = time.time()
        self._ai_requests: deque[dict[str, Any]] = deque(maxlen=max_events)
        self._security_events: deque[dict[str, Any]] = deque(maxlen=1000)
        self._audit_logs: deque[dict[str, Any]] = deque(maxlen=1000)

    def record_ai_request(
        self,
        *,
        request_id: str,
        task_type: str,
        endpoint: str,
        model_version: str,
        prompt_version: str,
        rubric_version: str | None,
        provider: str,
        is_mock: bool,
        input_tokens: int,
        output_tokens: int,
        cache_hit: bool,
        queue_ms: float,
        inference_ms: float,
        total_ms: float,
        status: str,
        error_code: str | None = None,
        user_id: str | None = None,
    ) -> dict[str, Any]:
        entry = {
            "id": str(uuid.uuid4())[:10],
            "request_id": request_id,
            "timestamp": _iso_now(),
            "task_type": task_type,
            "endpoint": endpoint,
            "model_version": model_version,
            "prompt_version": prompt_version,
            "rubric_version": rubric_version,
            "provider": provider,
            "is_mock": is_mock,
            "input_tokens": input_tokens,
            "output_tokens": output_tokens,
            "cache_hit": cache_hit,
            "queue_ms": round(queue_ms, 2),
            "inference_ms": round(inference_ms, 2),
            "total_ms": round(total_ms, 2),
            "status": status,
            "error_code": error_code,
            "user_id": user_id,
        }
        with self._lock:
            self._ai_requests.appendleft(entry)
        return entry

    def record_security_event(
        self,
        *,
        request_id: str,
        severity: str,
        event_type: str,
        detail: str,
        user_id: str | None = None,
        source_ip: str | None = None,
    ) -> dict[str, Any]:
        redacted_detail, _ = redact_pii(detail)
        ev = {
            "id": str(uuid.uuid4())[:10],
            "request_id": request_id,
            "timestamp": _iso_now(),
            "severity": severity,
            "event_type": event_type,
            "detail": redacted_detail[:400],
            "user_id": user_id,
            "source_ip": source_ip,
        }
        with self._lock:
            self._security_events.appendleft(ev)
        return ev

    def record_audit(
        self,
        *,
        actor: str,
        action: str,
        target: str,
        reason: str = "",
        metadata: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        safe_meta = {
            k: v
            for k, v in (metadata or {}).items()
            if k.lower() not in {"password", "secret", "api_key", "token", "authorization"}
        }
        entry = {
            "id": str(uuid.uuid4())[:10],
            "timestamp": _iso_now(),
            "actor": actor,
            "action": action,
            "target": target,
            "reason": reason[:300],
            "metadata": safe_meta,
        }
        with self._lock:
            self._audit_logs.appendleft(entry)
        return entry

    def get_summary(self) -> dict[str, Any]:
        with self._lock:
            reqs = list(self._ai_requests)
            sec = list(self._security_events)
            audits = list(self._audit_logs)

        total = len(reqs)
        failed = sum(1 for r in reqs if r["status"] != "ok")
        cache_hits = sum(1 for r in reqs if r["cache_hit"])
        latencies = sorted(r["total_ms"] for r in reqs)
        by_task = Counter(r["task_type"] for r in reqs)

        return {
            "uptime_seconds": int(time.time() - self._started_at),
            "total_ai_requests": total,
            "failed_requests": failed,
            "error_rate_percent": round((failed / total) * 100, 2) if total else 0.0,
            "cache_hit_rate_percent": round((cache_hits / total) * 100, 2) if total else 0.0,
            "p50_latency_ms": _percentile(latencies, 50),
            "p95_latency_ms": _percentile(latencies, 95),
            "p99_latency_ms": _percentile(latencies, 99),
            "requests_by_task": dict(by_task),
            "security_events_count": len(sec),
            "audit_logs_count": len(audits),
            "recent_requests": reqs[:30],
            "recent_security_events": sec[:20],
            "recent_audit_logs": audits[:25],
        }

    def export_prometheus_text(self) -> str:
        s = self.get_summary()
        lines = [
            "# HELP interviewlm_uptime_seconds Engine process uptime in seconds",
            "# TYPE interviewlm_uptime_seconds gauge",
            f"interviewlm_uptime_seconds {s['uptime_seconds']}",
            "# HELP interviewlm_ai_requests_total Total AI inference/engine requests",
            "# TYPE interviewlm_ai_requests_total counter",
            f"interviewlm_ai_requests_total {s['total_ai_requests']}",
            "# HELP interviewlm_ai_requests_failed_total Total failed AI requests",
            "# TYPE interviewlm_ai_requests_failed_total counter",
            f"interviewlm_ai_requests_failed_total {s['failed_requests']}",
            "# HELP interviewlm_latency_p95_ms P95 end-to-end AI latency in ms",
            "# TYPE interviewlm_latency_p95_ms gauge",
            f"interviewlm_latency_p95_ms {s['p95_latency_ms']}",
            "# HELP interviewlm_security_events_total Total security events detected",
            "# TYPE interviewlm_security_events_total counter",
            f"interviewlm_security_events_total {s['security_events_count']}",
        ]
        return "\n".join(lines) + "\n"


telemetry = TelemetryCollector()
