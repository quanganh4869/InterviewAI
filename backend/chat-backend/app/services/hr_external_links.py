from __future__ import annotations

import json
import secrets
import uuid
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any
from urllib.parse import urlparse

DEFAULT_DATA_DIR = Path(__file__).resolve().parents[1] / "data"

SUPPORTED_PLATFORMS: dict[str, dict[str, Any]] = {
    "facebook": {"label": "Facebook", "domains": ("facebook.com", "fb.com", "fb.watch")},
    "linkedin": {"label": "LinkedIn", "domains": ("linkedin.com", "lnkd.in")},
    "itviec": {"label": "ITviec", "domains": ("itviec.com",)},
    "topcv": {"label": "TopCV", "domains": ("topcv.vn",)},
    "vietnamworks": {"label": "VietnamWorks", "domains": ("vietnamworks.com",)},
    "careerviet": {"label": "CareerViet", "domains": ("careerviet.vn",)},
    "other": {"label": "Kênh khác", "domains": ()},
}

DEFAULT_REPLY_TEMPLATE = (
    "Chào bạn, cảm ơn bạn đã quan tâm vị trí {{job_title}}. "
    "Bạn vui lòng thực hiện bài phỏng vấn AI đánh giá năng lực tại đường dẫn: {{test_link}}"
)


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def validate_post_url(url: str) -> str:
    cleaned = (url or "").strip()
    if not cleaned:
        raise ValueError("Đường dẫn bài đăng không được để trống.")
    parsed = urlparse(cleaned)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("Đường dẫn bài đăng phải là URL hợp lệ bắt đầu bằng http:// hoặc https://.")
    return cleaned


def detect_platform_from_url(url: str) -> str:
    host = (urlparse(url).netloc or "").lower()
    if host.startswith("www."):
        host = host[4:]
    for key, meta in SUPPORTED_PLATFORMS.items():
        if any(host == d or host.endswith(f".{d}") for d in meta["domains"]):
            return key
    return "other"


class HrExternalLinksStore:
    def __init__(self, storage_path: Path | None = None, persist: bool = True) -> None:
        self._lock = Lock()
        self._persist = persist
        self._storage_path = storage_path or (DEFAULT_DATA_DIR / "hr_external_links.json")
        self._links: list[dict[str, Any]] = []
        if self._persist:
            self._load()

    def _load(self) -> None:
        if not self._storage_path.exists():
            return
        try:
            raw = json.loads(self._storage_path.read_text(encoding="utf-8"))
            if isinstance(raw, list):
                self._links = raw
        except Exception:
            self._links = []

    def _save(self) -> None:
        if not self._persist:
            return
        self._storage_path.parent.mkdir(parents=True, exist_ok=True)
        self._storage_path.write_text(
            json.dumps(self._links, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    def list_links(
        self,
        *,
        platform: str = "",
        job_posting_id: int | None = None,
        search: str = "",
    ) -> list[dict[str, Any]]:
        plat = (platform or "").strip().lower()
        q = (search or "").strip().lower()
        with self._lock:
            snapshot = [dict(item) for item in self._links]

        result = []
        for item in snapshot:
            if plat and plat != "all" and item["platform"] != plat:
                continue
            if job_posting_id is not None and item.get("job_posting_id") != job_posting_id:
                continue
            if q and q not in f"{item['post_title']} {item['job_posting_title']} {item['post_url']} {item['platform']}".lower():
                continue
            result.append(item)
        return result

    def create_link(
        self,
        *,
        job_posting_id: int | None,
        job_posting_title: str,
        post_url: str,
        platform: str | None = None,
        post_title: str = "",
        auto_send_test_link: bool = True,
        auto_reply_template: str = "",
        hr_email: str = "hr",
    ) -> dict[str, Any]:
        valid_url = validate_post_url(post_url)
        resolved_platform = (platform or "").strip().lower() or detect_platform_from_url(valid_url)
        if resolved_platform not in SUPPORTED_PLATFORMS:
            resolved_platform = "other"

        token = secrets.token_urlsafe(8)
        job_segment = f"/viec-lam/{job_posting_id}" if job_posting_id else "/luyen-phong-van"
        test_invite_path = f"{job_segment}?source={resolved_platform}&ref={token}"
        now = _iso_now()

        record = {
            "id": str(uuid.uuid4())[:10],
            "job_posting_id": job_posting_id,
            "job_posting_title": (job_posting_title or "").strip() or "Vị trí tuyển dụng",
            "platform": resolved_platform,
            "platform_label": SUPPORTED_PLATFORMS[resolved_platform]["label"],
            "post_url": valid_url,
            "post_title": (post_title or "").strip()
            or f"Bài đăng {SUPPORTED_PLATFORMS[resolved_platform]['label']}",
            "auto_send_test_link": bool(auto_send_test_link),
            "auto_reply_template": (auto_reply_template or "").strip() or DEFAULT_REPLY_TEMPLATE,
            "test_invite_token": token,
            "test_invite_path": test_invite_path,
            "status": "active",
            "created_by": hr_email,
            "created_at": now,
            "updated_at": now,
        }
        with self._lock:
            self._links.insert(0, record)
            self._save()
        return dict(record)

    def update_link(
        self,
        link_id: str,
        *,
        post_url: str | None = None,
        platform: str | None = None,
        post_title: str | None = None,
        job_posting_id: int | None = None,
        job_posting_title: str | None = None,
        auto_send_test_link: bool | None = None,
        auto_reply_template: str | None = None,
        status: str | None = None,
    ) -> dict[str, Any] | None:
        if post_url is not None:
            post_url = validate_post_url(post_url)
        if status is not None and status not in {"active", "paused"}:
            raise ValueError("Trạng thái liên kết phải là 'active' hoặc 'paused'.")

        with self._lock:
            for item in self._links:
                if item["id"] != link_id:
                    continue
                if post_url is not None:
                    item["post_url"] = post_url
                if platform is not None:
                    cleaned_plat = platform.strip().lower()
                    if cleaned_plat in SUPPORTED_PLATFORMS:
                        item["platform"] = cleaned_plat
                        item["platform_label"] = SUPPORTED_PLATFORMS[cleaned_plat]["label"]
                if post_title is not None and post_title.strip():
                    item["post_title"] = post_title.strip()
                if job_posting_id is not None:
                    item["job_posting_id"] = job_posting_id
                if job_posting_title is not None and job_posting_title.strip():
                    item["job_posting_title"] = job_posting_title.strip()
                if auto_send_test_link is not None:
                    item["auto_send_test_link"] = bool(auto_send_test_link)
                if auto_reply_template is not None and auto_reply_template.strip():
                    item["auto_reply_template"] = auto_reply_template.strip()
                if status is not None:
                    item["status"] = status
                job_segment = f"/viec-lam/{item['job_posting_id']}" if item.get("job_posting_id") else "/luyen-phong-van"
                item["test_invite_path"] = f"{job_segment}?source={item['platform']}&ref={item['test_invite_token']}"
                item["updated_at"] = _iso_now()
                self._save()
                return dict(item)
        return None

    def delete_link(self, link_id: str) -> bool:
        with self._lock:
            for idx, item in enumerate(self._links):
                if item["id"] == link_id:
                    self._links.pop(idx)
                    self._save()
                    return True
        return False


hr_external_links = HrExternalLinksStore()
