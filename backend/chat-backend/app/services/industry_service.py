from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any

from services.ops_telemetry import ops_telemetry

DEFAULT_DATA_DIR = Path(__file__).resolve().parents[1] / "data"


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class IndustryCatalogStore:
    """Thread-safe persistent store for enabled/disabled states of the 34-industry catalog."""

    def __init__(self, storage_path: Path | None = None) -> None:
        self._lock = Lock()
        self._storage_path = storage_path or (DEFAULT_DATA_DIR / "industry_catalog.json")
        self._disabled_ids: list[str] = []
        self._updated_at: str | None = None
        self._updated_by: str | None = None
        self._load()

    def _load(self) -> None:
        if not self._storage_path.exists():
            return
        try:
            raw = json.loads(self._storage_path.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                self._disabled_ids = list(raw.get("disabled_ids", []))
                self._updated_at = raw.get("updated_at")
                self._updated_by = raw.get("updated_by")
        except Exception:
            self._disabled_ids = []

    def _save(self) -> None:
        self._storage_path.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "disabled_ids": self._disabled_ids,
            "updated_at": self._updated_at,
            "updated_by": self._updated_by,
        }
        self._storage_path.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    def get_catalog_state(self) -> dict[str, Any]:
        with self._lock:
            return {
                "disabled_ids": list(self._disabled_ids),
                "updated_at": self._updated_at,
                "updated_by": self._updated_by,
            }

    def set_industry_status(
        self,
        *,
        industry_id: str,
        enabled: bool,
        actor_email: str = "admin",
    ) -> dict[str, Any]:
        cleaned = (industry_id or "").strip()
        if not cleaned:
            raise ValueError("Mã ngành nghề không hợp lệ.")
        with self._lock:
            if enabled:
                self._disabled_ids = [x for x in self._disabled_ids if x != cleaned]
            elif cleaned not in self._disabled_ids:
                self._disabled_ids.append(cleaned)
            self._updated_at = _iso_now()
            self._updated_by = actor_email
            self._save()
            snapshot = {
                "industry_id": cleaned,
                "enabled": bool(enabled),
                "disabled_ids": list(self._disabled_ids),
                "updated_at": self._updated_at,
                "updated_by": self._updated_by,
            }

        ops_telemetry.record_audit(
            actor=actor_email,
            action="enable_industry" if enabled else "disable_industry",
            target=f"industry:{cleaned}",
            reason=f"Đặt trạng thái hiển thị ngành nghề = {bool(enabled)}",
            result="success",
        )
        return snapshot


industry_catalog_store = IndustryCatalogStore()
