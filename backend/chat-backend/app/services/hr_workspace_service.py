from __future__ import annotations

import copy
import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any

DEFAULT_DATA_DIR = Path(__file__).resolve().parents[1] / "data"

VALID_PIPELINE_STAGES = {
    "reviewing",
    "ai_evaluated",
    "pending",
    "shortlisted",
    "interview_next",
    "offer",
    "hired",
    "rejected",
}

DEFAULT_EMAIL_TEMPLATES: list[dict[str, Any]] = [
    {
        "id": "invite_next_round",
        "name": "Mời phỏng vấn vòng tiếp theo",
        "subject": "Thư mời phỏng vấn vòng tiếp theo — [Tên vị trí]",
        "body": (
            "Chào [Tên ứng viên],\n\n"
            "Cảm ơn bạn đã hoàn thành buổi phỏng vấn trực tuyến cho vị trí [Tên vị trí]. "
            "Bộ phận tuyển dụng trân trọng mời bạn tham gia vòng trao đổi tiếp theo.\n\n"
            "Vui lòng phản hồi khung giờ thuận tiện trong tuần này.\n\n"
            "Trân trọng,\nBộ phận Tuyển dụng"
        ),
    },
    {
        "id": "request_more_info",
        "name": "Yêu cầu bổ sung hồ sơ / thông tin",
        "subject": "Bổ sung thông tin ứng tuyển — [Tên vị trí]",
        "body": (
            "Chào [Tên ứng viên],\n\n"
            "Chúng tôi đã nhận được hồ sơ của bạn cho vị trí [Tên vị trí]. "
            "Để thuận tiện cho bước đánh giá tiếp theo, bạn vui lòng bổ sung thêm thông tin "
            "kinh nghiệm hoặc tài liệu liên quan.\n\n"
            "Trân trọng,\nBộ phận Tuyển dụng"
        ),
    },
    {
        "id": "result_notice",
        "name": "Thông báo kết quả phỏng vấn",
        "subject": "Thông báo kết quả ứng tuyển — [Tên vị trí]",
        "body": (
            "Chào [Tên ứng viên],\n\n"
            "Cảm ơn bạn đã dành thời gian tham gia phỏng vấn cho vị trí [Tên vị trí]. "
            "Chúng tôi xin gửi thông báo cập nhật về kết quả đánh giá từ hội đồng tuyển dụng.\n\n"
            "Trân trọng,\nBộ phận Tuyển dụng"
        ),
    },
]


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class HrWorkspaceStore:
    """Thread-safe persistent store for HR email templates & manual pipeline stages."""

    def __init__(self, storage_path: Path | None = None) -> None:
        self._lock = Lock()
        self._storage_path = storage_path or (DEFAULT_DATA_DIR / "hr_workspace.json")
        self._email_templates: dict[str, list[dict[str, Any]]] = {}
        self._pipeline_stages: dict[str, dict[str, Any]] = {}
        self._load()

    def _load(self) -> None:
        if not self._storage_path.exists():
            return
        try:
            raw = json.loads(self._storage_path.read_text(encoding="utf-8"))
            self._email_templates = raw.get("email_templates", {}) if isinstance(raw, dict) else {}
            self._pipeline_stages = raw.get("pipeline_stages", {}) if isinstance(raw, dict) else {}
        except Exception:
            self._email_templates = {}
            self._pipeline_stages = {}

    def _save(self) -> None:
        self._storage_path.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "email_templates": self._email_templates,
            "pipeline_stages": self._pipeline_stages,
        }
        self._storage_path.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    # --- Email Templates ---
    def list_templates(self, hr_user_id: int | str) -> list[dict[str, Any]]:
        uid = str(hr_user_id)
        with self._lock:
            if uid not in self._email_templates or not self._email_templates[uid]:
                self._email_templates[uid] = copy.deepcopy(DEFAULT_EMAIL_TEMPLATES)
            return [dict(item) for item in self._email_templates[uid]]

    def create_template(
        self,
        hr_user_id: int | str,
        *,
        name: str,
        subject: str,
        body: str,
    ) -> dict[str, Any]:
        uid = str(hr_user_id)
        cleaned_name = (name or "").strip()
        if not cleaned_name:
            raise ValueError("Tên mẫu email không được để trống.")
        record = {
            "id": f"tpl_{uuid.uuid4().hex[:8]}",
            "name": cleaned_name[:120],
            "subject": (subject or "").strip()[:255],
            "body": (body or "").strip()[:4000],
            "updated_at": _iso_now(),
        }
        with self._lock:
            items = self._email_templates.setdefault(uid, copy.deepcopy(DEFAULT_EMAIL_TEMPLATES))
            items.append(record)
            self._save()
        return dict(record)

    def update_template(
        self,
        hr_user_id: int | str,
        template_id: str,
        *,
        name: str | None = None,
        subject: str | None = None,
        body: str | None = None,
    ) -> dict[str, Any] | None:
        uid = str(hr_user_id)
        with self._lock:
            items = self._email_templates.setdefault(uid, copy.deepcopy(DEFAULT_EMAIL_TEMPLATES))
            for item in items:
                if item["id"] != template_id:
                    continue
                if name is not None and name.strip():
                    item["name"] = name.strip()[:120]
                if subject is not None:
                    item["subject"] = subject.strip()[:255]
                if body is not None:
                    item["body"] = body.strip()[:4000]
                item["updated_at"] = _iso_now()
                self._save()
                return dict(item)
        return None

    def delete_template(self, hr_user_id: int | str, template_id: str) -> bool:
        uid = str(hr_user_id)
        with self._lock:
            items = self._email_templates.setdefault(uid, copy.deepcopy(DEFAULT_EMAIL_TEMPLATES))
            for idx, item in enumerate(items):
                if item["id"] == template_id:
                    items.pop(idx)
                    self._save()
                    return True
        return False

    def reset_templates(self, hr_user_id: int | str) -> list[dict[str, Any]]:
        uid = str(hr_user_id)
        with self._lock:
            self._email_templates[uid] = copy.deepcopy(DEFAULT_EMAIL_TEMPLATES)
            self._save()
            return [dict(item) for item in self._email_templates[uid]]

    # --- Manual HR Pipeline Stages (Never overwritten by AI failures) ---
    def list_pipeline_stages(self) -> dict[str, dict[str, Any]]:
        with self._lock:
            return {k: dict(v) for k, v in self._pipeline_stages.items()}

    def set_pipeline_stage(
        self,
        *,
        session_id: int | str,
        stage: str,
        note: str = "",
        actor_email: str = "hr",
    ) -> dict[str, Any]:
        cleaned_stage = (stage or "").strip().lower()
        if cleaned_stage not in VALID_PIPELINE_STAGES:
            raise ValueError(
                f"Trạng thái quy trình không hợp lệ. Chỉ chấp nhận: {', '.join(sorted(VALID_PIPELINE_STAGES))}."
            )
        sid = str(session_id).strip()
        record = {
            "session_id": sid,
            "stage": cleaned_stage,
            "note": (note or "").strip()[:1000],
            "updated_by": actor_email,
            "updated_at": _iso_now(),
        }
        with self._lock:
            self._pipeline_stages[sid] = record
            self._save()
        return dict(record)


hr_workspace_store = HrWorkspaceStore()
