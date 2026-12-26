from __future__ import annotations

import hashlib
import hmac
import time
import uuid
from pathlib import Path
from typing import Any

from interviewlm.config import settings


class ObjectStorageService:
    """
    S3/MinIO-compatible abstraction with local filesystem backend for dev/testing.
    Stores files with SHA-256 checksum, owner isolation, and expiring HMAC signed tokens.
    """

    def __init__(self, base_dir: Path | None = None, signing_secret: str | None = None) -> None:
        self._base_dir = base_dir or settings.STORAGE_DIR
        self._secret = (signing_secret or settings.INTERNAL_API_KEY).encode("utf-8")
        self._meta: dict[str, dict[str, Any]] = {}

    def put_bytes(
        self,
        *,
        owner_id: str,
        category: str,
        filename: str,
        content: bytes,
        content_type: str,
    ) -> dict[str, Any]:
        digest = hashlib.sha256(content).hexdigest()
        object_key = f"{category}/{owner_id}/{uuid.uuid4().hex[:12]}_{filename}"
        target = self._base_dir / object_key
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(content)
        record = {
            "storage_key": object_key,
            "owner_id": owner_id,
            "category": category,
            "filename": filename,
            "content_type": content_type,
            "size_bytes": len(content),
            "sha256": digest,
        }
        self._meta[object_key] = record
        return dict(record)

    def create_signed_token(self, storage_key: str, owner_id: str, ttl_seconds: int = 300) -> dict[str, Any]:
        meta = self._meta.get(storage_key)
        if not meta or meta["owner_id"] != owner_id:
            raise PermissionError("Không có quyền truy cập tệp này.")
        expires_at = int(time.time()) + ttl_seconds
        msg = f"{storage_key}:{owner_id}:{expires_at}".encode("utf-8")
        sig = hmac.new(self._secret, msg, hashlib.sha256).hexdigest()
        return {"storage_key": storage_key, "expires_at": expires_at, "signature": sig}

    def verify_signed_token(self, storage_key: str, owner_id: str, expires_at: int, signature: str) -> bool:
        if int(time.time()) > int(expires_at):
            return False
        msg = f"{storage_key}:{owner_id}:{expires_at}".encode("utf-8")
        expected = hmac.new(self._secret, msg, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected, signature)


object_storage = ObjectStorageService()
