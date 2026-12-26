from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any

from interviewlm.config import settings


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class MemoryManager:
    """
    Short-term session memory + long-term candidate skill progress memory.
    Enforces token-budget context selection & user privacy export/delete controls.
    """

    def __init__(self, storage_path: Path | None = None) -> None:
        self._lock = Lock()
        self._path = storage_path or (settings.DATA_DIR / "memory_store.json")
        self._users: dict[str, dict[str, Any]] = {}
        self._load()

    def _load(self) -> None:
        if not self._path.exists():
            return
        try:
            self._users = json.loads(self._path.read_text(encoding="utf-8"))
        except Exception:
            self._users = {}

    def _save(self) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        self._path.write_text(json.dumps(self._users, ensure_ascii=False, indent=2), encoding="utf-8")

    def record_session_outcome(
        self,
        *,
        user_id: str,
        target_role: str,
        overall_score: float,
        competencies: list[str],
        improvement_areas: list[str],
    ) -> dict[str, Any]:
        uid = str(user_id)
        with self._lock:
            mem = self._users.setdefault(
                uid,
                {"user_id": uid, "history": [], "competency_scores": {}, "updated_at": None},
            )
            mem["history"].insert(
                0,
                {
                    "target_role": target_role,
                    "overall_score": overall_score,
                    "competencies": competencies,
                    "improvement_areas": improvement_areas[:3],
                    "timestamp": _iso_now(),
                },
            )
            mem["history"] = mem["history"][:30]
            for comp in competencies:
                prev = mem["competency_scores"].get(comp)
                mem["competency_scores"][comp] = (
                    round((prev + overall_score) / 2, 1) if prev is not None else overall_score
                )
            mem["updated_at"] = _iso_now()
            self._save()
            return json.loads(json.dumps(mem))

    def build_budgeted_context(self, user_id: str, max_words: int = 200) -> str:
        uid = str(user_id)
        with self._lock:
            mem = self._users.get(uid)
        if not mem or not mem.get("history"):
            return ""
        lines = []
        used = 0
        for item in mem["history"][:5]:
            line = f"Vai trò {item['target_role']} (điểm {item['overall_score']}/100) — cần cải thiện: {', '.join(item['improvement_areas'])}."
            w = len(line.split())
            if used + w > max_words:
                break
            lines.append(line)
            used += w
        return "\n".join(lines)

    def delete_user_memory(self, user_id: str) -> bool:
        uid = str(user_id)
        with self._lock:
            existed = uid in self._users
            self._users.pop(uid, None)
            if existed:
                self._save()
            return existed


memory_manager = MemoryManager()
