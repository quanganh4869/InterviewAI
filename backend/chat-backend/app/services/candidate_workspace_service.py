from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any

DEFAULT_DATA_DIR = Path(__file__).resolve().parents[1] / "data"


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class CandidateWorkspaceStore:
    """Thread-safe persistent store for Candidate saved jobs & competency profiles."""

    def __init__(self, storage_path: Path | None = None) -> None:
        self._lock = Lock()
        self._storage_path = storage_path or (DEFAULT_DATA_DIR / "candidate_workspace.json")
        self._saved_jobs: dict[str, list[dict[str, Any]]] = {}
        self._profiles: dict[str, dict[str, Any]] = {}
        self._load()

    def _load(self) -> None:
        if not self._storage_path.exists():
            return
        try:
            raw = json.loads(self._storage_path.read_text(encoding="utf-8"))
            self._saved_jobs = raw.get("saved_jobs", {}) if isinstance(raw, dict) else {}
            self._profiles = raw.get("profiles", {}) if isinstance(raw, dict) else {}
        except Exception:
            self._saved_jobs = {}
            self._profiles = {}

    def _save(self) -> None:
        self._storage_path.parent.mkdir(parents=True, exist_ok=True)
        payload = {"saved_jobs": self._saved_jobs, "profiles": self._profiles}
        self._storage_path.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    # --- Saved Jobs ---
    def list_saved_jobs(self, user_id: int | str) -> dict[str, Any]:
        uid = str(user_id)
        with self._lock:
            items = [dict(x) for x in self._saved_jobs.get(uid, [])]
        return {
            "job_ids": [str(item["job_posting_id"]) for item in items],
            "items": items,
            "total": len(items),
        }

    def save_job(self, user_id: int | str, job_posting_id: int | str) -> dict[str, Any]:
        uid = str(user_id)
        jid = str(job_posting_id).strip()
        if not jid:
            raise ValueError("Mã công việc không hợp lệ.")
        with self._lock:
            current = self._saved_jobs.setdefault(uid, [])
            if not any(str(x["job_posting_id"]) == jid for x in current):
                current.insert(0, {"job_posting_id": jid, "saved_at": _iso_now()})
                self._save()
            items = [dict(x) for x in current]
        return {
            "saved": True,
            "job_posting_id": jid,
            "job_ids": [str(item["job_posting_id"]) for item in items],
            "total": len(items),
        }

    def unsave_job(self, user_id: int | str, job_posting_id: int | str) -> dict[str, Any]:
        uid = str(user_id)
        jid = str(job_posting_id).strip()
        with self._lock:
            current = self._saved_jobs.get(uid, [])
            next_items = [x for x in current if str(x["job_posting_id"]) != jid]
            removed = len(next_items) != len(current)
            self._saved_jobs[uid] = next_items
            if removed:
                self._save()
            items = [dict(x) for x in next_items]
        return {
            "saved": False,
            "removed": removed,
            "job_posting_id": jid,
            "job_ids": [str(item["job_posting_id"]) for item in items],
            "total": len(items),
        }

    # --- Competency Profile ---
    def get_competency_profile(self, user_id: int | str) -> dict[str, Any]:
        uid = str(user_id)
        with self._lock:
            existing = self._profiles.get(uid)
            if existing:
                return dict(existing)
        return {
            "industry_id": "it-software",
            "target_role": "",
            "experience_level": "junior",
            "years_of_experience": "",
            "education": "",
            "hard_skills": "",
            "soft_skills": "",
            "languages": "Tiếng Việt",
            "certifications": "",
            "career_goal": "",
            "updated_at": None,
        }

    def upsert_competency_profile(
        self,
        user_id: int | str,
        profile_data: dict[str, Any],
    ) -> dict[str, Any]:
        uid = str(user_id)
        sanitized = {
            "industry_id": str(profile_data.get("industry_id") or "it-software").strip(),
            "target_role": str(profile_data.get("target_role") or "").strip()[:200],
            "experience_level": str(profile_data.get("experience_level") or "junior").strip()[:64],
            "years_of_experience": str(profile_data.get("years_of_experience") or "").strip()[:32],
            "education": str(profile_data.get("education") or "").strip()[:300],
            "hard_skills": str(profile_data.get("hard_skills") or "").strip()[:1000],
            "soft_skills": str(profile_data.get("soft_skills") or "").strip()[:1000],
            "languages": str(profile_data.get("languages") or "Tiếng Việt").strip()[:300],
            "certifications": str(profile_data.get("certifications") or "").strip()[:1000],
            "career_goal": str(profile_data.get("career_goal") or "").strip()[:1500],
            "updated_at": _iso_now(),
        }
        with self._lock:
            self._profiles[uid] = sanitized
            self._save()
        return dict(sanitized)


candidate_workspace_store = CandidateWorkspaceStore()
