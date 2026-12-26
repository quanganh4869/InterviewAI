from __future__ import annotations

import hashlib
import json
import random
import time
from collections import OrderedDict
from threading import Lock
from typing import Any, Callable

from interviewlm.config import settings


def build_cache_key(
    *,
    namespace: str,
    tenant_id: str = "default",
    user_id: str = "anonymous",
    task_type: str = "",
    input_payload: Any = "",
    model_version: str = "",
    adapter_version: str = "",
    prompt_version: str = "",
    rubric_version: str = "",
    knowledge_version: str = "",
) -> str:
    """Deterministic, user-isolated, version-scoped cache key."""
    serialized = json.dumps(input_payload, sort_keys=True, ensure_ascii=False, default=str)
    input_hash = hashlib.sha256(serialized.encode("utf-8")).hexdigest()[:16]
    parts = [
        "ilm",
        namespace,
        f"t:{tenant_id}",
        f"u:{user_id}",
        f"task:{task_type or 'generic'}",
        f"m:{model_version or 'none'}",
        f"a:{adapter_version or 'none'}",
        f"p:{prompt_version or 'none'}",
        f"r:{rubric_version or 'none'}",
        f"k:{knowledge_version or 'none'}",
        input_hash,
    ]
    return ":".join(parts)


class CacheManager:
    """
    Multi-tier cache (L1 in-process LRU + optional Redis distributed tier).
    Gracefully falls back to L1 when Redis is unavailable. Never caches errors.
    """

    def __init__(self, max_l1_items: int | None = None, redis_url: str | None = None) -> None:
        self._max_items = max_l1_items or settings.CACHE_L1_MAX_ITEMS
        self._l1: OrderedDict[str, tuple[float, Any, str]] = OrderedDict()
        self._lock = Lock()
        self._key_locks: dict[str, Lock] = {}
        self._redis_client = None
        self._redis_status = "disabled"
        self._metrics = {
            "hits": 0,
            "misses": 0,
            "evictions": 0,
            "invalidations": 0,
            "redis_errors": 0,
        }
        url = redis_url if redis_url is not None else settings.REDIS_URL
        if url:
            self._init_redis(url)

    def _init_redis(self, url: str) -> None:
        try:
            import redis  # type: ignore

            client = redis.Redis.from_url(url, socket_timeout=1.5, decode_responses=True)
            client.ping()
            self._redis_client = client
            self._redis_status = "connected"
        except Exception:
            self._redis_client = None
            self._redis_status = "fallback_l1"
            self._metrics["redis_errors"] += 1

    def _clamp_ttl(self, ttl_seconds: int) -> int:
        bounded = max(1, min(int(ttl_seconds), settings.CACHE_MAX_TTL_SECONDS))
        # Apply up to +10% jitter to avoid synchronized expiration stampede
        jitter = random.randint(0, max(1, bounded // 10))
        return bounded + jitter

    def get(self, key: str) -> tuple[bool, Any]:
        now = time.time()
        with self._lock:
            item = self._l1.get(key)
            if item is not None:
                expires_at, value, _ = item
                if expires_at > now:
                    self._l1.move_to_end(key)
                    self._metrics["hits"] += 1
                    return True, value
                del self._l1[key]

        if self._redis_client is not None:
            try:
                raw = self._redis_client.get(key)
                if raw is not None:
                    parsed = json.loads(raw)
                    with self._lock:
                        self._metrics["hits"] += 1
                    return True, parsed
            except Exception:
                self._metrics["redis_errors"] += 1

        with self._lock:
            self._metrics["misses"] += 1
        return False, None

    def set(self, key: str, value: Any, *, namespace: str, ttl_seconds: int | None = None) -> None:
        # Never cache transient errors or None
        if value is None or (isinstance(value, dict) and value.get("error_code")):
            return
        ttl = self._clamp_ttl(ttl_seconds or settings.CACHE_DEFAULT_TTL_SECONDS)
        expires_at = time.time() + ttl

        with self._lock:
            if key in self._l1:
                self._l1.move_to_end(key)
            self._l1[key] = (expires_at, value, namespace)
            while len(self._l1) > self._max_items:
                self._l1.popitem(last=False)
                self._metrics["evictions"] += 1

        if self._redis_client is not None:
            try:
                self._redis_client.setex(key, ttl, json.dumps(value, ensure_ascii=False, default=str))
            except Exception:
                self._metrics["redis_errors"] += 1

    def get_or_compute(
        self,
        *,
        key: str,
        namespace: str,
        ttl_seconds: int,
        compute_fn: Callable[[], Any],
    ) -> tuple[bool, Any]:
        """Cache-aside with per-key lock for stampede protection."""
        hit, val = self.get(key)
        if hit:
            return True, val

        with self._lock:
            key_lock = self._key_locks.setdefault(key, Lock())

        with key_lock:
            hit2, val2 = self.get(key)
            if hit2:
                return True, val2
            computed = compute_fn()
            self.set(key, computed, namespace=namespace, ttl_seconds=ttl_seconds)
            return False, computed

    def invalidate_namespace(self, namespace: str) -> int:
        if not namespace or namespace == "*":
            raise ValueError("Phải chỉ định namespace cụ thể; không cho phép xóa toàn bộ cache ngoài ý muốn.")
        removed = 0
        with self._lock:
            keys_to_delete = [k for k, (_, _, ns) in self._l1.items() if ns == namespace]
            for k in keys_to_delete:
                del self._l1[k]
                removed += 1
            self._metrics["invalidations"] += removed

        if self._redis_client is not None:
            try:
                pattern = f"ilm:{namespace}:*"
                for k in self._redis_client.scan_iter(match=pattern):
                    self._redis_client.delete(k)
                    removed += 1
            except Exception:
                self._metrics["redis_errors"] += 1
        return removed

    def get_stats(self) -> dict[str, Any]:
        now = time.time()
        with self._lock:
            ns_counts: dict[str, int] = {}
            active_keys = 0
            for _, (exp, _, ns) in self._l1.items():
                if exp > now:
                    active_keys += 1
                    ns_counts[ns] = ns_counts.get(ns, 0) + 1
            hits = self._metrics["hits"]
            misses = self._metrics["misses"]
            total_ops = hits + misses
            return {
                "redis_status": self._redis_status,
                "l1_active_keys": active_keys,
                "l1_capacity": self._max_items,
                "namespaces": ns_counts,
                "hits": hits,
                "misses": misses,
                "hit_rate_percent": round((hits / total_ops) * 100, 2) if total_ops else 0.0,
                "evictions": self._metrics["evictions"],
                "invalidations": self._metrics["invalidations"],
                "redis_errors": self._metrics["redis_errors"],
            }


cache_manager = CacheManager()
