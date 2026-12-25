import sys
from pathlib import Path

APP_DIR = Path(__file__).resolve().parents[1]
if str(APP_DIR) not in sys.path:
    sys.path.insert(0, str(APP_DIR))

import pytest
from services.ops_telemetry import OpsTelemetryStore, extract_trusted_client_ip


def test_trusted_proxy_ip_extraction_blocks_spoofed_header():
    # Direct external client cannot spoof X-Forwarded-For
    assert extract_trusted_client_ip("198.51.100.22", "1.2.3.4") == "198.51.100.22"
    # Trusted local proxy forwards valid client IP
    assert extract_trusted_client_ip("127.0.0.1", "203.0.113.9, 10.0.0.1") == "203.0.113.9"


def test_ip_blocking_cidr_allowlist_and_self_lockout_protection():
    store = OpsTelemetryStore()

    # Prevent Admin self-lockout
    with pytest.raises(ValueError, match="Không thể chặn"):
        store.add_ip_rule(
            target="127.0.0.0/24",
            rule_type="deny",
            reason="Test self block",
            actor_email="admin@example.test",
            actor_ip="127.0.0.1",
        )

    # Block external CIDR
    rule = store.add_ip_rule(
        target="203.0.113.0/24",
        rule_type="deny",
        reason="Scanning endpoints",
        actor_email="admin@example.test",
        actor_ip="127.0.0.1",
    )
    allowed, matched = store.check_ip_access("203.0.113.55")
    assert allowed is False
    assert matched["id"] == rule["id"]

    # Allowlist overrides denylist
    store.add_ip_rule(
        target="203.0.113.55/32",
        rule_type="allow",
        reason="Trusted partner",
        actor_email="admin@example.test",
        actor_ip="127.0.0.1",
    )
    allowed_after, _ = store.check_ip_access("203.0.113.55")
    assert allowed_after is True

    # Audit logs recorded both actions
    audits = store.list_audit_logs()["items"]
    assert len(audits) == 2
    assert audits[0]["action"] == "allow_ip"
    assert audits[1]["action"] == "block_ip"


def test_telemetry_metrics_and_log_filtering_never_store_secrets():
    store = OpsTelemetryStore()
    store.record_request(
        request_id="req-001",
        method="GET",
        path="/v1_0/job-postings/public",
        status_code=200,
        latency_ms=42.5,
        client_ip="198.51.100.10",
        user_agent="Mozilla/5.0",
    )
    store.record_request(
        request_id="req-002",
        method="POST",
        path="/v1_0/auth/login",
        status_code=401,
        latency_ms=115.0,
        client_ip="198.51.100.10",
        user_agent="Mozilla/5.0",
    )

    overview = store.get_overview("1h")
    assert overview["api_metrics"]["total_requests"] == 2
    assert overview["api_metrics"]["failed_requests"] == 1
    assert overview["api_metrics"]["error_rate"] == 50.0

    warn_logs = store.query_logs(level="warn", ip="198.51.100.10")
    assert warn_logs["total"] == 1
    assert warn_logs["items"][0]["request_id"] == "req-002"

    # Secrets stripped from audit metadata
    audit = store.record_audit(
        actor="admin@example.test",
        action="test_action",
        target="config",
        metadata={"password": "secret", "api_key": "sk-123", "safe": "ok"},
    )
    assert "password" not in audit["metadata"]
    assert "api_key" not in audit["metadata"]
    assert audit["metadata"]["safe"] == "ok"


def test_maintenance_announcement_schedule_validation_and_audit():
    store = OpsTelemetryStore()

    # End time before start time must be rejected
    with pytest.raises(ValueError, match="phải sau"):
        store.set_maintenance(
            announcement_active=True,
            message="Nâng cấp CSDL",
            scheduled_start="2026-12-26T22:00:00+07:00",
            scheduled_end="2026-12-26T21:00:00+07:00",
            actor="admin@example.test",
        )

    # Valid scheduled maintenance announcement (without blocking HTTP 503 yet)
    state = store.set_maintenance(
        announcement_active=True,
        message="Hệ thống sẽ nâng cấp máy chủ AI định kỳ.",
        scheduled_start="2026-12-26T22:00:00+07:00",
        scheduled_end="2026-12-26T23:30:00+07:00",
        actor="admin@example.test",
    )
    assert state["enabled"] is False
    assert state["announcement_active"] is True
    assert state["scheduled_start"] == "2026-12-26T22:00:00+07:00"
    assert state["scheduled_end"] == "2026-12-26T23:30:00+07:00"

    audits = store.list_audit_logs()["items"]
    assert audits[0]["action"] == "announce_maintenance"
    assert audits[0]["metadata"]["scheduled_end"] == "2026-12-26T23:30:00+07:00"


def test_per_user_log_management_query_delete_and_clear_with_audit():
    store = OpsTelemetryStore()
    store.record_request(
        request_id="req-u1-a",
        method="POST",
        path="/v1_0/auth/login",
        status_code=200,
        latency_ms=34.0,
        client_ip="198.51.100.11",
        user_agent="Chrome",
        category="auth",
        user_id=1,
        user_email="user1@example.test",
    )
    store.record_request(
        request_id="req-u1-b",
        method="POST",
        path="/v1_0/interview-sessions/start",
        status_code=500,
        latency_ms=120.0,
        client_ip="198.51.100.12",
        user_agent="Chrome",
        category="api",
        user_id=1,
        user_email="user1@example.test",
    )
    store.record_request(
        request_id="req-u2-a",
        method="GET",
        path="/v1_0/job-postings/hr",
        status_code=200,
        latency_ms=22.0,
        client_ip="198.51.100.20",
        user_agent="Firefox",
        category="api",
        user_id=2,
        user_email="hr@example.test",
    )

    u1_logs = store.get_user_logs(user_id=1, user_email="user1@example.test")
    assert u1_logs["total"] == 2
    assert u1_logs["summary"]["error_count"] == 1
    assert u1_logs["summary"]["unique_ips"] == ["198.51.100.11", "198.51.100.12"]

    # Delete a single log of user 1
    assert store.delete_user_log(log_id="req-u1-a", user_id=1, actor_email="admin@example.test") is True
    assert store.get_user_logs(user_id=1)["total"] == 1

    # Clear remaining logs of user 1 (user 2 logs must stay intact)
    cleared = store.clear_user_logs(user_id=1, actor_email="admin@example.test", reason="Dọn dẹp log cũ")
    assert cleared == 1
    assert store.get_user_logs(user_id=1)["total"] == 0
    assert store.get_user_logs(user_id=2)["total"] == 1

    audits = store.list_audit_logs()["items"]
    assert audits[0]["action"] == "clear_user_logs"
    assert audits[1]["action"] == "delete_user_log"
