from __future__ import annotations

import ipaddress
import math
import os
import platform
import time
import uuid
from collections import Counter, deque
from datetime import datetime, timedelta, timezone
from threading import Lock
from typing import Any


WINDOW_SECONDS = {
    "15m": 15 * 60,
    "1h": 60 * 60,
    "6h": 6 * 60 * 60,
    "24h": 24 * 60 * 60,
    "7d": 7 * 24 * 60 * 60,
    "30d": 30 * 24 * 60 * 60,
}

SENSITIVE_HEADER_KEYS = {"authorization", "cookie", "x-api-key"}


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _iso_now() -> str:
    return _utc_now().isoformat()


def _percentile(sorted_values: list[float], p: float) -> float:
    if not sorted_values:
        return 0.0
    idx = (len(sorted_values) - 1) * (p / 100.0)
    low = math.floor(idx)
    high = math.ceil(idx)
    if low == high:
        return round(sorted_values[low], 2)
    return round(sorted_values[low] + (sorted_values[high] - sorted_values[low]) * (idx - low), 2)


def extract_trusted_client_ip(
    direct_host: str | None,
    forwarded_for: str | None,
    trusted_proxies: set[str] | None = None,
) -> str:
    """
    Extract client IP safely. Only trust X-Forwarded-For when the direct peer
    is a configured trusted proxy; otherwise ignore client-spoofed headers.
    """
    host = (direct_host or "unknown").strip()
    proxies = trusted_proxies if trusted_proxies is not None else {"127.0.0.1", "::1"}
    if forwarded_for and host in proxies:
        first_hop = forwarded_for.split(",")[0].strip()
        try:
            ipaddress.ip_address(first_hop)
            return first_hop
        except ValueError:
            return host
    return host


def parse_ip_or_cidr(target: str) -> ipaddress.IPv4Network | ipaddress.IPv6Network:
    cleaned = (target or "").strip()
    if not cleaned:
        raise ValueError("Địa chỉ IP hoặc CIDR không được để trống.")
    return ipaddress.ip_network(cleaned, strict=False)


class OpsTelemetryStore:
    def __init__(self, max_logs: int = 2000, max_audit: int = 1000):
        self._lock = Lock()
        self._started_at = time.time()
        self._logs: deque[dict[str, Any]] = deque(maxlen=max_logs)
        self._audit_logs: deque[dict[str, Any]] = deque(maxlen=max_audit)
        self._ip_rules: list[dict[str, Any]] = []
        self._ip_stats: dict[str, dict[str, Any]] = {}
        self._maintenance: dict[str, Any] = {
            "enabled": False,
            "announcement_active": False,
            "message": "Hệ thống đang bảo trì định kỳ. Vui lòng quay lại sau ít phút.",
            "scheduled_start": None,
            "scheduled_end": None,
            "updated_at": None,
            "updated_by": None,
        }
        self._feature_flags: dict[str, bool] = {
            "personalized_interview_v2": True,
            "ai_3d_interviewer": True,
            "public_job_board": True,
        }

    # --- IP Access Rules (Allowlist / Denylist with CIDR & Self-Lockout Protection) ---
    def check_ip_access(self, client_ip: str) -> tuple[bool, dict[str, Any] | None]:
        """Return (allowed, matched_rule). Allowlist takes precedence over Denylist."""
        try:
            addr = ipaddress.ip_address(client_ip)
        except ValueError:
            return True, None

        now_iso = _iso_now()
        with self._lock:
            active_rules = [
                r
                for r in self._ip_rules
                if r["active"] and (not r.get("expires_at") or r["expires_at"] > now_iso)
            ]
            # 1. Explicit allowlist wins
            for rule in active_rules:
                if rule["rule_type"] == "allow":
                    net = ipaddress.ip_network(rule["target"], strict=False)
                    if addr in net:
                        rule["hit_count"] += 1
                        return True, rule
            # 2. Denylist blocks
            for rule in active_rules:
                if rule["rule_type"] == "deny":
                    net = ipaddress.ip_network(rule["target"], strict=False)
                    if addr in net:
                        rule["hit_count"] += 1
                        return False, rule
        return True, None

    def add_ip_rule(
        self,
        *,
        target: str,
        rule_type: str,
        reason: str,
        actor_email: str,
        actor_ip: str,
        expires_in_minutes: int | None = None,
    ) -> dict[str, Any]:
        if rule_type not in {"allow", "deny"}:
            raise ValueError("Loại quy tắc phải là 'allow' hoặc 'deny'.")
        network = parse_ip_or_cidr(target)

        # Prevent Admin self-lockout
        if rule_type == "deny":
            try:
                if ipaddress.ip_address(actor_ip) in network:
                    raise ValueError(
                        f"Không thể chặn {network} vì trùng với địa chỉ IP hiện tại của bạn ({actor_ip})."
                    )
            except ValueError as exc:
                if "Không thể chặn" in str(exc):
                    raise

        expires_at = None
        if expires_in_minutes and expires_in_minutes > 0:
            expires_at = (_utc_now() + timedelta(minutes=expires_in_minutes)).isoformat()

        rule = {
            "id": str(uuid.uuid4())[:8],
            "target": str(network),
            "rule_type": rule_type,
            "reason": (reason or "").strip() or "Quản trị viên thiết lập",
            "created_by": actor_email,
            "created_at": _iso_now(),
            "expires_at": expires_at,
            "active": True,
            "hit_count": 0,
        }
        with self._lock:
            self._ip_rules.insert(0, rule)
        self.record_audit(
            actor=actor_email,
            action="block_ip" if rule_type == "deny" else "allow_ip",
            target=rule["target"],
            reason=rule["reason"],
            result="success",
            metadata={"rule_id": rule["id"], "expires_at": expires_at},
        )
        return rule

    def remove_ip_rule(self, rule_id: str, actor_email: str) -> bool:
        removed = None
        with self._lock:
            for idx, r in enumerate(self._ip_rules):
                if r["id"] == rule_id:
                    removed = self._ip_rules.pop(idx)
                    break
        if removed:
            self.record_audit(
                actor=actor_email,
                action="remove_ip_rule",
                target=removed["target"],
                reason="Gỡ bỏ quy tắc IP",
                result="success",
                metadata={"rule_id": rule_id, "rule_type": removed["rule_type"]},
            )
            return True
        return False

    def list_ip_rules(self) -> list[dict[str, Any]]:
        with self._lock:
            return [dict(r) for r in self._ip_rules]

    # --- Request Telemetry & Structured Logging (No Secrets / No Request Bodies) ---
    def record_request(
        self,
        *,
        request_id: str,
        method: str,
        path: str,
        status_code: int,
        latency_ms: float,
        client_ip: str,
        user_agent: str,
        category: str = "api",
        user_id: int | str | None = None,
        user_email: str | None = None,
    ) -> None:
        now = time.time()
        ts_iso = _iso_now()
        level = "error" if status_code >= 500 else "warn" if status_code >= 400 else "info"
        entry = {
            "id": request_id,
            "request_id": request_id,
            "timestamp": ts_iso,
            "epoch": now,
            "level": level,
            "category": category,
            "service": "chat-backend",
            "method": method,
            "endpoint": path,
            "status_code": status_code,
            "latency_ms": round(latency_ms, 2),
            "ip": client_ip,
            "user_agent": (user_agent or "")[:180],
            "user_id": str(user_id) if user_id is not None else None,
            "user_email": (user_email or "").strip().lower() or None,
        }
        with self._lock:
            self._logs.appendleft(entry)
            stat = self._ip_stats.get(client_ip)
            if not stat:
                stat = {
                    "ip": client_ip,
                    "first_seen": ts_iso,
                    "last_seen": ts_iso,
                    "total_requests": 0,
                    "failed_requests": 0,
                    "auth_failures": 0,
                    "user_agent": entry["user_agent"],
                }
                self._ip_stats[client_ip] = stat
            stat["last_seen"] = ts_iso
            stat["total_requests"] += 1
            if status_code >= 400:
                stat["failed_requests"] += 1
            if "/auth/" in path and status_code in (401, 403):
                stat["auth_failures"] += 1
            if entry["user_agent"]:
                stat["user_agent"] = entry["user_agent"]

    # --- Immutable Append-Only Audit Logs ---
    def record_audit(
        self,
        *,
        actor: str,
        action: str,
        target: str,
        reason: str = "",
        result: str = "success",
        metadata: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        safe_meta = {
            k: v
            for k, v in (metadata or {}).items()
            if k.lower() not in {"password", "token", "secret", "api_key", "authorization"}
        }
        record = {
            "id": str(uuid.uuid4())[:10],
            "timestamp": _iso_now(),
            "actor": actor,
            "action": action,
            "target": target,
            "reason": reason,
            "result": result,
            "metadata": safe_meta,
        }
        with self._lock:
            self._audit_logs.appendleft(record)
        return record

    def list_audit_logs(self, page: int = 1, page_size: int = 50) -> dict[str, Any]:
        with self._lock:
            items = list(self._audit_logs)
        total = len(items)
        start = (page - 1) * page_size
        return {
            "items": items[start : start + page_size],
            "total": total,
            "page": page,
            "page_size": page_size,
        }

    # --- Maintenance Mode & Feature Flags ---
    def get_maintenance(self) -> dict[str, Any]:
        with self._lock:
            return dict(self._maintenance)

    def set_maintenance(
        self,
        *,
        enabled: bool | None = None,
        announcement_active: bool | None = None,
        message: str | None = None,
        scheduled_start: str | None = None,
        scheduled_end: str | None = None,
        clear_schedule: bool = False,
        actor: str = "admin",
    ) -> dict[str, Any]:
        if scheduled_start and scheduled_end:
            try:
                start_dt = datetime.fromisoformat(scheduled_start.replace("Z", "+00:00"))
                end_dt = datetime.fromisoformat(scheduled_end.replace("Z", "+00:00"))
                if end_dt <= start_dt:
                    raise ValueError("Thời gian dự kiến hoàn thành phải sau thời gian bắt đầu.")
            except ValueError as exc:
                if "phải sau" in str(exc):
                    raise
                raise ValueError("Định dạng thời gian bảo trì không hợp lệ.") from exc

        with self._lock:
            if enabled is not None:
                self._maintenance["enabled"] = bool(enabled)
            if announcement_active is not None:
                self._maintenance["announcement_active"] = bool(announcement_active)
            if message is not None and message.strip():
                self._maintenance["message"] = message.strip()
            if clear_schedule:
                self._maintenance["scheduled_start"] = None
                self._maintenance["scheduled_end"] = None
            else:
                if scheduled_start is not None:
                    self._maintenance["scheduled_start"] = scheduled_start.strip() or None
                if scheduled_end is not None:
                    self._maintenance["scheduled_end"] = scheduled_end.strip() or None
            self._maintenance["updated_at"] = _iso_now()
            self._maintenance["updated_by"] = actor
            snapshot = dict(self._maintenance)

        if announcement_active is True and not snapshot["enabled"]:
            action_name = "announce_maintenance"
        elif announcement_active is False and enabled is None:
            action_name = "clear_maintenance_announcement"
        else:
            action_name = "enable_maintenance" if snapshot["enabled"] else "disable_maintenance"

        self.record_audit(
            actor=actor,
            action=action_name,
            target="system",
            reason=snapshot["message"],
            result="success",
            metadata={
                "enabled": snapshot["enabled"],
                "announcement_active": snapshot["announcement_active"],
                "scheduled_start": snapshot["scheduled_start"],
                "scheduled_end": snapshot["scheduled_end"],
            },
        )
        return snapshot

    def get_feature_flags(self) -> dict[str, bool]:
        with self._lock:
            return dict(self._feature_flags)

    def set_feature_flag(self, key: str, enabled: bool, actor: str) -> dict[str, bool]:
        cleaned = (key or "").strip()
        if not cleaned:
            raise ValueError("Tên feature flag không hợp lệ.")
        with self._lock:
            self._feature_flags[cleaned] = bool(enabled)
            snapshot = dict(self._feature_flags)
        self.record_audit(
            actor=actor,
            action="update_feature_flag",
            target=cleaned,
            reason=f"Đặt trạng thái = {bool(enabled)}",
            result="success",
        )
        return snapshot

    # --- Query Logs (Server-Side Filtering & Pagination) ---
    def query_logs(
        self,
        *,
        search: str = "",
        level: str = "",
        category: str = "",
        ip: str = "",
        endpoint: str = "",
        status_code: int | None = None,
        request_id: str = "",
        user_id: int | str | None = None,
        user_email: str = "",
        page: int = 1,
        page_size: int = 50,
    ) -> dict[str, Any]:
        q = (search or "").strip().lower()
        lvl = (level or "").strip().lower()
        cat = (category or "").strip().lower()
        ip_q = (ip or "").strip().lower()
        ep_q = (endpoint or "").strip().lower()
        rid_q = (request_id or "").strip().lower()
        uid_q = str(user_id).strip() if user_id is not None and str(user_id).strip() else ""
        email_q = (user_email or "").strip().lower()

        with self._lock:
            snapshot = list(self._logs)

        filtered = []
        for row in snapshot:
            if uid_q or email_q:
                matches_uid = bool(uid_q and row.get("user_id") == uid_q)
                matches_email = bool(email_q and (row.get("user_email") or "").lower() == email_q)
                if not (matches_uid or matches_email):
                    continue
            if lvl and row["level"] != lvl:
                continue
            if cat and row.get("category") != cat:
                continue
            if ip_q and ip_q not in row["ip"].lower():
                continue
            if ep_q and ep_q not in row["endpoint"].lower():
                continue
            if status_code is not None and row["status_code"] != status_code:
                continue
            if rid_q and rid_q not in row["request_id"].lower():
                continue
            if q and q not in f"{row['method']} {row['endpoint']} {row['ip']} {row['request_id']} {row['status_code']} {row.get('user_email') or ''}".lower():
                continue
            filtered.append(row)

        total = len(filtered)
        start = (page - 1) * page_size
        return {
            "items": filtered[start : start + page_size],
            "total": total,
            "page": page,
            "page_size": page_size,
        }

    # --- Per-User Log Management ---
    def get_user_logs(
        self,
        *,
        user_id: int | str,
        user_email: str = "",
        search: str = "",
        level: str = "",
        category: str = "",
        page: int = 1,
        page_size: int = 50,
    ) -> dict[str, Any]:
        all_user_rows = self.query_logs(
            user_id=user_id,
            user_email=user_email,
            page=1,
            page_size=5000,
        )["items"]
        result = self.query_logs(
            user_id=user_id,
            user_email=user_email,
            search=search,
            level=level,
            category=category,
            page=page,
            page_size=page_size,
        )
        unique_ips = sorted({r["ip"] for r in all_user_rows if r.get("ip")})
        return {
            **result,
            "summary": {
                "total_logs": len(all_user_rows),
                "error_count": sum(1 for r in all_user_rows if r["status_code"] >= 500),
                "warn_count": sum(1 for r in all_user_rows if 400 <= r["status_code"] < 500),
                "unique_ips": unique_ips,
                "last_activity": all_user_rows[0]["timestamp"] if all_user_rows else None,
            },
        }

    def delete_user_log(
        self,
        *,
        log_id: str,
        user_id: int | str,
        user_email: str = "",
        actor_email: str = "admin",
    ) -> bool:
        uid_q = str(user_id).strip()
        email_q = (user_email or "").strip().lower()
        removed = None
        with self._lock:
            kept: deque[dict[str, Any]] = deque(maxlen=self._logs.maxlen)
            for row in self._logs:
                matches_user = row.get("user_id") == uid_q or (
                    bool(email_q) and (row.get("user_email") or "").lower() == email_q
                )
                if removed is None and matches_user and (row.get("id") == log_id or row.get("request_id") == log_id):
                    removed = row
                    continue
                kept.append(row)
            self._logs = kept

        if removed:
            self.record_audit(
                actor=actor_email,
                action="delete_user_log",
                target=f"user:{uid_q}",
                reason=f"Xóa bản ghi log {log_id}",
                result="success",
                metadata={"log_id": log_id, "endpoint": removed.get("endpoint")},
            )
            return True
        return False

    def clear_user_logs(
        self,
        *,
        user_id: int | str,
        user_email: str = "",
        actor_email: str = "admin",
        reason: str = "Quản trị viên dọn dẹp log người dùng",
    ) -> int:
        uid_q = str(user_id).strip()
        email_q = (user_email or "").strip().lower()
        deleted_count = 0
        with self._lock:
            kept: deque[dict[str, Any]] = deque(maxlen=self._logs.maxlen)
            for row in self._logs:
                matches_user = row.get("user_id") == uid_q or (
                    bool(email_q) and (row.get("user_email") or "").lower() == email_q
                )
                if matches_user:
                    deleted_count += 1
                    continue
                kept.append(row)
            self._logs = kept

        self.record_audit(
            actor=actor_email,
            action="clear_user_logs",
            target=f"user:{uid_q}",
            reason=reason.strip() or "Quản trị viên dọn dẹp log người dùng",
            result="success",
            metadata={"deleted_count": deleted_count, "user_email": email_q or None},
        )
        return deleted_count

    # --- IP Intelligence Table ---
    def list_ips(self, search: str = "", status: str = "") -> list[dict[str, Any]]:
        q = (search or "").strip().lower()
        st = (status or "").strip().lower()
        with self._lock:
            stats_copy = [dict(v) for v in self._ip_stats.values()]

        enriched = []
        for item in stats_copy:
            allowed, rule = self.check_ip_access(item["ip"])
            ip_status = "blocked" if not allowed else ("allowed" if rule else "normal")
            row = {
                **item,
                "status": ip_status,
                "rule_id": rule["id"] if rule else None,
            }
            if q and q not in row["ip"].lower() and q not in (row.get("user_agent") or "").lower():
                continue
            if st and st != "all" and row["status"] != st:
                continue
            enriched.append(row)

        enriched.sort(key=lambda r: r["total_requests"], reverse=True)
        return enriched

    # --- Real Process & API Observability Overview ---
    def get_overview(self, window: str = "1h") -> dict[str, Any]:
        seconds = WINDOW_SECONDS.get(window, 3600)
        cutoff = time.time() - seconds

        with self._lock:
            recent = [r for r in self._logs if r["epoch"] >= cutoff]

        total = len(recent)
        success_count = sum(1 for r in recent if r["status_code"] < 400)
        error_count = total - success_count
        latencies = sorted(r["latency_ms"] for r in recent)
        status_dist = Counter(f"{r['status_code'] // 100}xx" for r in recent)

        ep_counts: Counter[str] = Counter()
        ep_errors: Counter[str] = Counter()
        ep_latencies: dict[str, list[float]] = {}
        for r in recent:
            ep = f"{r['method']} {r['endpoint']}"
            ep_counts[ep] += 1
            if r["status_code"] >= 400:
                ep_errors[ep] += 1
            ep_latencies.setdefault(ep, []).append(r["latency_ms"])

        top_endpoints = [
            {
                "endpoint": ep,
                "count": cnt,
                "errors": ep_errors.get(ep, 0),
                "avg_latency_ms": round(sum(ep_latencies[ep]) / len(ep_latencies[ep]), 2),
            }
            for ep, cnt in ep_counts.most_common(8)
        ]

        # Real host/process metrics (never fabricated; reports null when unavailable)
        cpu_percent = None
        ram_percent = None
        memory_rss_mb = None
        metrics_source = "process_stdlib"
        try:
            import psutil  # type: ignore

            proc = psutil.Process(os.getpid())
            cpu_percent = round(psutil.cpu_percent(interval=None), 1)
            ram_percent = round(psutil.virtual_memory().percent, 1)
            memory_rss_mb = round(proc.memory_info().rss / (1024 * 1024), 1)
            metrics_source = "psutil"
        except Exception:
            pass

        return {
            "window": window,
            "updated_at": _iso_now(),
            "service_status": "healthy",
            "uptime_seconds": int(time.time() - self._started_at),
            "api_metrics": {
                "total_requests": total,
                "success_requests": success_count,
                "failed_requests": error_count,
                "success_rate": round((success_count / total) * 100, 2) if total else 100.0,
                "error_rate": round((error_count / total) * 100, 2) if total else 0.0,
                "avg_latency_ms": round(sum(latencies) / total, 2) if total else 0.0,
                "p50_latency_ms": _percentile(latencies, 50),
                "p95_latency_ms": _percentile(latencies, 95),
                "p99_latency_ms": _percentile(latencies, 99),
                "status_distribution": dict(status_dist),
                "top_endpoints": top_endpoints,
            },
            "runtime": {
                "python_version": platform.python_version(),
                "os": f"{platform.system()} {platform.release()}",
                "cpu_cores": os.cpu_count(),
                "cpu_percent": cpu_percent,
                "ram_percent": ram_percent,
                "memory_rss_mb": memory_rss_mb,
                "metrics_source": metrics_source,
            },
            "maintenance": self.get_maintenance(),
            "feature_flags": self.get_feature_flags(),
            "active_ip_rules_count": len(self.list_ip_rules()),
        }


ops_telemetry = OpsTelemetryStore()
