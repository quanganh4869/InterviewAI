from __future__ import annotations

import time
import uuid

from services.ops_telemetry import extract_trusted_client_ip, ops_telemetry
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse


MAINTENANCE_EXEMPT_PREFIXES = ("/health", "/v1_0/health", "/v1_0/admin", "/v1_0/auth")


class OpsTelemetryMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        request_id = request.headers.get("x-request-id") or str(uuid.uuid4())[:12]
        direct_host = request.client.host if request.client else "unknown"
        client_ip = extract_trusted_client_ip(direct_host, request.headers.get("x-forwarded-for"))
        user_agent = request.headers.get("user-agent", "")
        path = request.url.path
        method = request.method
        started = time.perf_counter()

        # 1. Enforce IP Allowlist / Denylist
        allowed, matched_rule = ops_telemetry.check_ip_access(client_ip)
        if not allowed:
            latency_ms = (time.perf_counter() - started) * 1000.0
            ops_telemetry.record_request(
                request_id=request_id,
                method=method,
                path=path,
                status_code=403,
                latency_ms=latency_ms,
                client_ip=client_ip,
                user_agent=user_agent,
                category="security",
            )
            return JSONResponse(
                status_code=403,
                content={
                    "success": False,
                    "message": "Truy cập bị từ chối bởi chính sách bảo mật IP.",
                    "request_id": request_id,
                    "rule_id": matched_rule["id"] if matched_rule else None,
                },
                headers={"X-Request-ID": request_id},
            )

        # 2. Enforce Maintenance Mode (Admin & Auth routes stay accessible for safe operations)
        maintenance = ops_telemetry.get_maintenance()
        if maintenance.get("enabled") and not path.startswith(MAINTENANCE_EXEMPT_PREFIXES):
            latency_ms = (time.perf_counter() - started) * 1000.0
            ops_telemetry.record_request(
                request_id=request_id,
                method=method,
                path=path,
                status_code=503,
                latency_ms=latency_ms,
                client_ip=client_ip,
                user_agent=user_agent,
                category="system",
            )
            return JSONResponse(
                status_code=503,
                content={
                    "success": False,
                    "message": maintenance.get("message") or "Hệ thống đang bảo trì.",
                    "scheduled_start": maintenance.get("scheduled_start"),
                    "scheduled_end": maintenance.get("scheduled_end"),
                    "request_id": request_id,
                },
                headers={"X-Request-ID": request_id},
            )

        # 3. Execute request and capture real status + latency
        status_code = 500
        try:
            response = await call_next(request)
            status_code = response.status_code
            response.headers["X-Request-ID"] = request_id
            return response
        finally:
            latency_ms = (time.perf_counter() - started) * 1000.0
            ops_telemetry.record_request(
                request_id=request_id,
                method=method,
                path=path,
                status_code=status_code,
                latency_ms=latency_ms,
                client_ip=client_ip,
                user_agent=user_agent,
                category="auth" if "/auth/" in path else "api",
            )
