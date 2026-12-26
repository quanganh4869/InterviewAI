import sys
from datetime import timedelta
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

APP_DIR = Path(__file__).resolve().parents[1]
if str(APP_DIR) not in sys.path:
    sys.path.insert(0, str(APP_DIR))

import pytest
from authlib.jose.errors import ExpiredTokenError
from configuration.middleware.jwt_auth_middleware import JWTAuthMiddleware
from core.enums.user_enum import UserRole
from core.messages import CustomMessageCode
from fastapi.testclient import TestClient
from main import create_app
from services.candidate_workspace_service import CandidateWorkspaceStore
from services.hr_external_links import HrExternalLinksStore
from services.hr_workspace_service import HrWorkspaceStore
from services.industry_service import IndustryCatalogStore
from services.key_manager_service import KeyManager
from services.ops_telemetry import OpsTelemetryStore


def _make_fake_user(user_id: int, role: UserRole, email: str):
    return SimpleNamespace(id=user_id, role=role, email=email, name=f"Test {role.value}")


def _issue_token(user_id: int, minutes: int = 15) -> str:
    return KeyManager().create_access_token(
        payload_data={"iss": "Chat App", "sub": str(user_id), "scope": "openid email profile"},
        expires_delta=timedelta(minutes=minutes),
    )


@pytest.fixture()
def isolated_env(tmp_path: Path, monkeypatch):
    """Isolate all stateful stores and mount a fresh FastAPI app for clean integration testing."""
    ops_store = OpsTelemetryStore()
    cand_store = CandidateWorkspaceStore(storage_path=tmp_path / "cand.json")
    hr_store = HrWorkspaceStore(storage_path=tmp_path / "hr.json")
    ext_store = HrExternalLinksStore(storage_path=tmp_path / "ext.json", persist=True)
    ind_store = IndustryCatalogStore(storage_path=tmp_path / "ind.json")

    import api.admin_ops_api as admin_ops_api
    import api.candidate_workspace_api as cand_api
    import api.hr_external_links_api as ext_api
    import api.hr_workspace_api as hr_api
    import api.industry_api as ind_api
    import configuration.middleware.ops_telemetry_middleware as ops_mw
    import services.industry_service as ind_svc

    monkeypatch.setattr(ops_mw, "ops_telemetry", ops_store)
    monkeypatch.setattr(admin_ops_api, "ops_telemetry", ops_store)
    monkeypatch.setattr(ind_svc, "ops_telemetry", ops_store)
    monkeypatch.setattr(cand_api, "candidate_workspace_store", cand_store)
    monkeypatch.setattr(hr_api, "hr_workspace_store", hr_store)
    monkeypatch.setattr(ext_api, "hr_external_links", ext_store)
    monkeypatch.setattr(ind_api, "industry_catalog_store", ind_store)

    app = create_app()
    users = {
        "user": _make_fake_user(101, UserRole.USER, "candidate@example.test"),
        "hr": _make_fake_user(202, UserRole.HR, "hr@example.test"),
        "admin": _make_fake_user(303, UserRole.ADMIN, "admin@example.test"),
    }
    tokens = {
        role: _issue_token(u.id, minutes=30)
        for role, u in users.items()
    }
    token_to_user = {tokens[role]: users[role] for role in users}

    async def fake_validate_token(token: str):
        return token_to_user.get(token)

    with patch.object(JWTAuthMiddleware, "validate_token", side_effect=fake_validate_token):
        client = TestClient(app, raise_server_exceptions=False)
        yield SimpleNamespace(
            client=client,
            tokens=tokens,
            users=users,
            ops_store=ops_store,
        )


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}", "Origin": "http://localhost:3000"}


def test_public_endpoints_auth_methods_jwks_and_google_redirect(isolated_env):
    c = isolated_env.client

    r_health = c.get("/health", headers={"Origin": "http://localhost:3000"})
    assert r_health.status_code == 200
    assert "db_connected" in r_health.json()["data"]
    assert r_health.headers.get("access-control-allow-origin") in ("*", "http://localhost:3000")

    r_methods = c.get("/v1_0/auth/methods")
    assert r_methods.status_code == 200
    methods_data = r_methods.json()["data"]
    assert methods_data["google_oauth_redirect"] == "/v1_0/auth/login/google"
    assert methods_data["logout"] == "/v1_0/auth/logout"
    assert methods_data["google_configured"] is True

    r_jwks = c.get("/v1_0/auth/jwks")
    assert r_jwks.status_code == 200
    assert len(r_jwks.json()["data"]["keys"]) >= 1

    r_google = c.get("/v1_0/auth/login/google", follow_redirects=False)
    assert r_google.status_code in (302, 307)
    assert "accounts.google.com/o/oauth2/v2/auth" in r_google.headers["location"]

    r_maint_pub = c.get("/v1_0/admin/ops/maintenance/status")
    assert r_maint_pub.status_code == 200
    assert r_maint_pub.json()["data"]["enabled"] is False

    r_ind_pub = c.get("/v1_0/industries")
    assert r_ind_pub.status_code == 200
    assert r_ind_pub.json()["data"]["disabled_ids"] == []


def test_jwt_middleware_expired_token_and_cors_on_401(isolated_env):
    c = isolated_env.client

    # Missing token returns 401 WITH CORS header and success=False
    r_missing = c.get("/v1_0/candidate/saved-jobs", headers={"Origin": "http://localhost:3000"})
    assert r_missing.status_code == 401
    assert r_missing.headers.get("access-control-allow-origin") in ("*", "http://localhost:3000")
    body = r_missing.json()
    assert body["success"] is False
    assert body["code"] == 401

    # Expired RS256 token raises ExpiredTokenError inside KeyManager and yields TOKEN_EXPIRED code
    expired_token = _issue_token(999, minutes=-5)
    with pytest.raises(ExpiredTokenError):
        KeyManager().get_payload_access_token(expired_token)

    r_exp = c.get("/v1_0/candidate/saved-jobs", headers=_auth(expired_token))
    assert r_exp.status_code == 401
    assert r_exp.json()["msg_code"] == CustomMessageCode.TOKEN_EXPIRED.code


def test_cors_options_preflight_never_blocked_by_auth_or_maintenance(isolated_env):
    c = isolated_env.client
    # Enable Maintenance Mode
    isolated_env.ops_store.set_maintenance(
        enabled=True,
        announcement_active=True,
        message="Đang bảo trì thử nghiệm",
        scheduled_start="2026-12-27T02:00:00+00:00",
        scheduled_end="2026-12-27T03:00:00+00:00",
        actor="admin@example.test",
    )

    # OPTIONS preflight MUST succeed with CORS headers
    r_opt = c.options(
        "/v1_0/candidate/saved-jobs",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "Authorization",
        },
    )
    assert r_opt.status_code == 200
    assert r_opt.headers.get("access-control-allow-origin") in ("*", "http://localhost:3000")

    # Actual GET by Candidate receives HTTP 503 with schedule + CORS header
    r_503 = c.get("/v1_0/candidate/saved-jobs", headers=_auth(isolated_env.tokens["user"]))
    assert r_503.status_code == 503
    assert r_503.headers.get("access-control-allow-origin") in ("*", "http://localhost:3000")
    assert r_503.json()["scheduled_end"] == "2026-12-27T03:00:00+00:00"

    # Admin Ops endpoint stays accessible (200) during Maintenance Mode
    r_admin = c.get("/v1_0/admin/ops/overview", headers=_auth(isolated_env.tokens["admin"]))
    assert r_admin.status_code == 200


def test_candidate_saved_jobs_and_competency_profile_apis(isolated_env):
    c = isolated_env.client
    hdr = _auth(isolated_env.tokens["user"])

    # Saved jobs CRUD
    assert c.get("/v1_0/candidate/saved-jobs", headers=hdr).json()["data"]["job_ids"] == []
    r_save = c.post("/v1_0/candidate/saved-jobs/42", headers=hdr)
    assert r_save.status_code == 200
    assert r_save.json()["data"]["job_ids"] == ["42"]
    r_unsave = c.delete("/v1_0/candidate/saved-jobs/42", headers=hdr)
    assert r_unsave.status_code == 200
    assert r_unsave.json()["data"]["job_ids"] == []

    # Competency profile GET/PUT
    r_put = c.put(
        "/v1_0/candidate/competency-profile",
        headers=hdr,
        json={
            "industry_id": "finance-banking",
            "target_role": "Chuyên viên Tín dụng",
            "experience_level": "mid",
            "years_of_experience": "3 năm",
            "hard_skills": "Thẩm định hồ sơ, Phân tích tài chính",
            "career_goal": "Trở thành Trưởng nhóm Quan hệ Khách hàng",
        },
    )
    assert r_put.status_code == 200
    assert r_put.json()["data"]["target_role"] == "Chuyên viên Tín dụng"

    r_get = c.get("/v1_0/candidate/competency-profile", headers=hdr)
    assert r_get.status_code == 200
    assert r_get.json()["data"]["industry_id"] == "finance-banking"


def test_hr_workspace_external_links_and_rbac_isolation(isolated_env):
    c = isolated_env.client
    user_hdr = _auth(isolated_env.tokens["user"])
    hr_hdr = _auth(isolated_env.tokens["hr"])

    # Candidate must be rejected (403) from HR endpoints
    assert c.get("/v1_0/hr/email-templates", headers=user_hdr).status_code == 403
    assert c.get("/v1_0/hr/external-links", headers=user_hdr).status_code == 403
    assert c.get("/v1_0/hr/pipeline/stages", headers=user_hdr).status_code == 403

    # HR email templates CRUD + reset
    r_list = c.get("/v1_0/hr/email-templates", headers=hr_hdr)
    assert r_list.status_code == 200
    assert r_list.json()["data"]["total"] == 3

    r_create = c.post(
        "/v1_0/hr/email-templates",
        headers=hr_hdr,
        json={"name": "Thư mời phỏng vấn AI", "subject": "Link phỏng vấn", "body": "Chào bạn"},
    )
    assert r_create.status_code == 200
    tpl_id = r_create.json()["data"]["id"]

    r_upd = c.put(
        f"/v1_0/hr/email-templates/{tpl_id}",
        headers=hr_hdr,
        json={"subject": "Link phỏng vấn cập nhật"},
    )
    assert r_upd.status_code == 200
    assert r_upd.json()["data"]["subject"] == "Link phỏng vấn cập nhật"
    assert c.delete(f"/v1_0/hr/email-templates/{tpl_id}", headers=hr_hdr).status_code == 200
    assert c.post("/v1_0/hr/email-templates/reset", headers=hr_hdr).json()["data"]["total"] == 3

    # HR pipeline stage update
    assert c.patch(
        "/v1_0/hr/pipeline/77/stage",
        headers=hr_hdr,
        json={"stage": "invalid_stage"},
    ).status_code == 400
    r_stage = c.patch(
        "/v1_0/hr/pipeline/77/stage",
        headers=hr_hdr,
        json={"stage": "shortlisted", "note": "Ứng viên trả lời tốt"},
    )
    assert r_stage.status_code == 200
    assert c.get("/v1_0/hr/pipeline/stages", headers=hr_hdr).json()["data"]["stages"]["77"]["stage"] == "shortlisted"

    # HR external links (Facebook/LinkedIn/ITviec)
    r_ext = c.post(
        "/v1_0/hr/external-links",
        headers=hr_hdr,
        json={
            "job_posting_id": 5,
            "job_posting_title": "Backend Engineer",
            "post_url": "https://www.linkedin.com/jobs/view/123456",
            "post_title": "LinkedIn Hiring Post",
            "auto_send_test_link": True,
        },
    )
    assert r_ext.status_code == 200
    ext_data = r_ext.json()["data"]
    assert ext_data["platform"] == "linkedin"
    assert "/viec-lam/5?source=linkedin&ref=" in ext_data["test_invite_path"]

    r_ext_patch = c.patch(
        f"/v1_0/hr/external-links/{ext_data['id']}",
        headers=hr_hdr,
        json={"auto_send_test_link": False},
    )
    assert r_ext_patch.status_code == 200
    assert r_ext_patch.json()["data"]["auto_send_test_link"] is False
    assert c.delete(f"/v1_0/hr/external-links/{ext_data['id']}", headers=hr_hdr).status_code == 200


def test_admin_ops_industries_ip_blocking_and_rbac_isolation(isolated_env):
    c = isolated_env.client
    user_hdr = _auth(isolated_env.tokens["user"])
    hr_hdr = _auth(isolated_env.tokens["hr"])
    admin_hdr = _auth(isolated_env.tokens["admin"])

    # RBAC isolation: Candidate & HR cannot touch Admin Ops or Admin Industries mutation
    assert c.get("/v1_0/admin/ops/overview", headers=user_hdr).status_code == 403
    assert c.get("/v1_0/admin/ops/overview", headers=hr_hdr).status_code == 403
    assert c.patch("/v1_0/industries/it-software/status", headers=hr_hdr, json={"enabled": False}).status_code == 403

    # Admin updates industry status
    r_ind = c.patch("/v1_0/industries/it-software/status", headers=admin_hdr, json={"enabled": False})
    assert r_ind.status_code == 200
    assert "it-software" in r_ind.json()["data"]["disabled_ids"]

    # Admin schedules maintenance announcement
    r_bad_maint = c.post(
        "/v1_0/admin/ops/maintenance",
        headers=admin_hdr,
        json={
            "announcement_active": True,
            "scheduled_start": "2026-12-27T10:00:00+00:00",
            "scheduled_end": "2026-12-27T09:00:00+00:00",
        },
    )
    assert r_bad_maint.status_code == 400

    r_ok_maint = c.post(
        "/v1_0/admin/ops/maintenance",
        headers=admin_hdr,
        json={
            "enabled": False,
            "announcement_active": True,
            "message": "Bảo trì nâng cấp AI",
            "scheduled_start": "2026-12-27T10:00:00+00:00",
            "scheduled_end": "2026-12-27T11:30:00+00:00",
        },
    )
    assert r_ok_maint.status_code == 200
    assert c.get("/v1_0/admin/ops/maintenance/status").json()["data"]["announcement_active"] is True

    # Admin IP rule CRUD + per-user logs + audit logs
    r_rule = c.post(
        "/v1_0/admin/ops/ip-rules",
        headers=admin_hdr,
        json={"target": "203.0.113.0/24", "rule_type": "deny", "reason": "Brute force"},
    )
    assert r_rule.status_code == 200
    rid = r_rule.json()["data"]["id"]
    assert c.delete(f"/v1_0/admin/ops/ip-rules/{rid}", headers=admin_hdr).status_code == 200

    # Per-user logs recorded by OpsTelemetryMiddleware from earlier requests
    r_ulogs = c.get("/v1_0/admin/ops/users/303/logs", headers=admin_hdr)
    assert r_ulogs.status_code == 200
    assert r_ulogs.json()["data"]["summary"]["total_logs"] >= 1

    r_audits = c.get("/v1_0/admin/ops/audit-logs", headers=admin_hdr)
    assert r_audits.status_code == 200
    actions = [a["action"] for a in r_audits.json()["data"]["items"]]
    assert "announce_maintenance" in actions
    assert "disable_industry" in actions


def test_ip_blocking_middleware_returns_403_with_cors_headers(isolated_env):
    c = isolated_env.client
    # Block external IP forwarded by trusted proxy (TestClient peer is "testclient", so patch trusted proxy check)
    isolated_env.ops_store.add_ip_rule(
        target="203.0.113.99/32",
        rule_type="deny",
        reason="Test middleware enforcement",
        actor_email="admin@example.test",
        actor_ip="127.0.0.1",
    )
    import configuration.middleware.ops_telemetry_middleware as ops_mw

    with patch.object(ops_mw, "extract_trusted_client_ip", return_value="203.0.113.99"):
        r_blocked = c.get("/v1_0/industries", headers={"Origin": "http://localhost:3000"})
        assert r_blocked.status_code == 403
        assert r_blocked.headers.get("access-control-allow-origin") in ("*", "http://localhost:3000")
        assert r_blocked.headers.get("x-request-id")
        assert "IP" in r_blocked.json()["message"]
