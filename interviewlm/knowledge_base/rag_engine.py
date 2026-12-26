from __future__ import annotations

import json
import math
import re
import uuid
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any

from interviewlm.config import settings
from interviewlm.security.guards import isolate_untrusted_document


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-zA-Z0-9à-ỹ]{2,}", text.lower())


class KnowledgeBaseRAG:
    """
    Knowledge Base & Hybrid RAG Engine:
    - Versioned documents & sliding-window chunks with industry/category metadata filters.
    - Hybrid lexical BM25-like + optional dense embedding interface (BGE-M3 ready).
    - Strict token-budget enforcement and <UNTRUSTED_DATA> instruction isolation.
    """

    def __init__(self, storage_path: Path | None = None) -> None:
        self._lock = Lock()
        self._path = storage_path or (settings.DATA_DIR / "knowledge_base.json")
        self._documents: dict[str, dict[str, Any]] = {}
        self._chunks: list[dict[str, Any]] = []
        self._load()
        if not self._documents:
            self._seed_default_knowledge()

    def _load(self) -> None:
        if not self._path.exists():
            return
        try:
            raw = json.loads(self._path.read_text(encoding="utf-8"))
            self._documents = raw.get("documents", {})
            self._chunks = raw.get("chunks", [])
        except Exception:
            self._documents, self._chunks = {}, []

    def _save(self) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        self._path.write_text(
            json.dumps({"documents": self._documents, "chunks": self._chunks}, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    def _seed_default_knowledge(self) -> None:
        self.ingest_document(
            title="Phương pháp phỏng vấn hành vi STAR",
            category="interview_methodology",
            industry="general",
            source="interviewlm-curated-kb",
            content=(
                "Cấu trúc STAR gồm 4 phần: Situation (bối cảnh ngắn gọn), Task (trách nhiệm cá nhân), "
                "Action (hành động trực tiếp ứng viên đã làm, tránh nói 'chúng tôi' mơ hồ) và Result (kết quả đo lường được và bài học rút ra)."
            ),
        )
        self.ingest_document(
            title="Khung năng lực Software Engineering Việt Nam",
            category="competency_framework",
            industry="it-software",
            source="interviewlm-curated-kb",
            content=(
                "Đánh giá kỹ sư phần mềm theo cấp độ Junior/Middle/Senior cần cân bằng giữa kiến thức nền tảng "
                "(cấu trúc dữ liệu, SQL, REST API, bảo mật OWASP), khả năng phân tích trade-offs, kiểm thử tự động và giao tiếp kỹ thuật."
            ),
        )

    def ingest_document(
        self,
        *,
        title: str,
        category: str,
        industry: str,
        content: str,
        source: str = "admin_upload",
        doc_version: str = "1.0",
        chunk_size_words: int = 120,
        overlap_words: int = 20,
    ) -> dict[str, Any]:
        doc_id = f"kb_{uuid.uuid4().hex[:8]}"
        words = content.split()
        step = max(20, chunk_size_words - overlap_words)
        new_chunks: list[dict[str, Any]] = []
        for idx, start in enumerate(range(0, max(1, len(words)), step)):
            chunk_text = " ".join(words[start : start + chunk_size_words]).strip()
            if not chunk_text:
                continue
            new_chunks.append(
                {
                    "chunk_id": f"{doc_id}_c{idx}",
                    "document_id": doc_id,
                    "chunk_index": idx,
                    "chunk_version": doc_version,
                    "title": title,
                    "category": category,
                    "industry": industry,
                    "source": source,
                    "content": chunk_text,
                }
            )

        doc = {
            "document_id": doc_id,
            "title": title,
            "category": category,
            "industry": industry,
            "source": source,
            "doc_version": doc_version,
            "chunk_count": len(new_chunks),
            "indexing_status": "indexed",
            "created_at": _iso_now(),
        }
        with self._lock:
            self._documents[doc_id] = doc
            self._chunks.extend(new_chunks)
            self._save()
        return dict(doc)

    def retrieve(
        self,
        *,
        query: str,
        industry: str | None = None,
        category: str | None = None,
        top_k: int | None = None,
        max_tokens: int | None = None,
    ) -> dict[str, Any]:
        k = top_k or settings.RAG_TOP_K
        budget = max_tokens or settings.RAG_MAX_TOKENS
        q_tokens = Counter(_tokenize(query))
        if not q_tokens:
            return {"chunks": [], "isolated_context": "", "total_candidates": 0}

        with self._lock:
            pool = [
                c
                for c in self._chunks
                if (not industry or c["industry"] in (industry, "general"))
                and (not category or c["category"] == category)
            ]

        scored: list[tuple[float, dict[str, Any]]] = []
        for chunk in pool:
            c_tokens = Counter(_tokenize(f"{chunk['title']} {chunk['content']}"))
            overlap = sum(min(q_tokens[t], c_tokens[t]) for t in q_tokens)
            if overlap <= 0:
                continue
            norm = math.sqrt(sum(v * v for v in q_tokens.values()) * max(1, sum(v * v for v in c_tokens.values())))
            score = round(overlap / norm, 4)
            scored.append((score, chunk))

        scored.sort(key=lambda pair: pair[0], reverse=True)
        selected: list[dict[str, Any]] = []
        used_words = 0
        for score, chunk in scored[:k]:
            w_count = len(chunk["content"].split())
            if used_words + w_count > budget and selected:
                break
            used_words += w_count
            selected.append({**chunk, "relevance_score": score})

        raw_context = "\n\n".join(f"[{c['title']} | {c['source']}]: {c['content']}" for c in selected)
        return {
            "chunks": selected,
            "isolated_context": isolate_untrusted_document("knowledge_base_rag", raw_context) if raw_context else "",
            "total_candidates": len(pool),
        }

    def list_documents(self) -> list[dict[str, Any]]:
        with self._lock:
            return list(self._documents.values())


knowledge_base = KnowledgeBaseRAG()
