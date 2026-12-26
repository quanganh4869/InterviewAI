from __future__ import annotations

import csv
import hashlib
import io
import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any

from interviewlm.config import settings
from interviewlm.monitoring.telemetry import telemetry
from interviewlm.security.guards import redact_pii

REQUIRED_SAMPLE_FIELDS = ("task_type", "industry", "job_role", "experience_level", "language", "input_text", "expected_output")


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _content_fingerprint(sample: dict[str, Any]) -> str:
    raw = f"{sample.get('task_type','')}|{sample.get('input_text','')}".strip().lower()
    normalized = " ".join(raw.split())
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()[:20]


def _score_sample_quality(sample: dict[str, Any]) -> float:
    score = 0.4
    in_len = len(str(sample.get("input_text") or "").split())
    out_len = len(str(sample.get("expected_output") or "").split())
    if in_len >= 12:
        score += 0.25
    if out_len >= 15:
        score += 0.25
    if sample.get("source") and sample.get("license"):
        score += 0.1
    return round(min(1.0, score), 2)


CURATED_GOLDEN_SEED: list[dict[str, Any]] = [
    {
        "task_type": "answer_evaluation",
        "source": "curated_golden_v1",
        "source_group": "grp_it_01",
        "license": "internal-cc-by",
        "language": "vi",
        "industry": "it-software",
        "job_role": "Backend Python Developer",
        "experience_level": "middle",
        "difficulty": 3,
        "input_text": "Câu hỏi: Bạn xử lý tình huống API chậm do N+1 query trong PostgreSQL như thế nào? Câu trả lời: Tôi dùng EXPLAIN ANALYZE phát hiện N+1 query, đổi sang selectinload/JOIN và thêm composite index, giúp P95 latency giảm từ 850ms xuống 95ms.",
        "expected_output": json.dumps({"expected_score_100": 85.0, "quality_tier": "excellent"}, ensure_ascii=False),
        "review_status": "approved",
    },
    {
        "task_type": "answer_evaluation",
        "source": "curated_golden_v1",
        "source_group": "grp_sales_01",
        "license": "internal-cc-by",
        "language": "vi",
        "industry": "sales",
        "job_role": "Chuyên viên Kinh doanh B2B",
        "experience_level": "junior",
        "difficulty": 2,
        "input_text": "Câu hỏi: Khi khách hàng từ chối vì giá cao, bạn xử lý ra sao? Câu trả lời: Em không biết nữa, chắc giảm giá cho họ thôi.",
        "expected_output": json.dumps({"expected_score_100": 28.0, "quality_tier": "low"}, ensure_ascii=False),
        "review_status": "approved",
    },
    {
        "task_type": "answer_evaluation",
        "source": "curated_golden_v1",
        "source_group": "grp_cskh_01",
        "license": "internal-cc-by",
        "language": "vi",
        "industry": "customer-service",
        "job_role": "Chuyên viên Chăm sóc Khách hàng",
        "experience_level": "fresher",
        "difficulty": 2,
        "input_text": "Câu hỏi: Làm sao xử lý khách hàng bức xúc vì giao hàng trễ? Câu trả lời: Đầu tiên tôi lắng nghe và xin lỗi chân thành, kiểm tra ngay mã vận đơn với bộ phận kho vận, hẹn mốc giao cụ thể trong 24 giờ và gọi lại xác nhận khi khách đã nhận đủ hàng.",
        "expected_output": json.dumps({"expected_score_100": 80.0, "quality_tier": "strong"}, ensure_ascii=False),
        "review_status": "approved",
    },
    {
        "task_type": "question_generation",
        "source": "curated_golden_v1",
        "source_group": "grp_acc_01",
        "license": "internal-cc-by",
        "language": "vi",
        "industry": "accounting",
        "job_role": "Kế toán tổng hợp",
        "experience_level": "middle",
        "difficulty": 3,
        "input_text": "Kỹ năng CV: MISA, lập báo cáo tài chính, quyết toán thuế GTGT. Mục tiêu: kiểm tra năng lực xử lý sai sót chứng từ.",
        "expected_output": json.dumps({"question": "Nếu phát hiện hóa đơn đầu vào bị kê khai sai kỳ sau khi đã nộp tờ khai thuế GTGT, bạn sẽ xử lý điều chỉnh theo quy trình nào?"}, ensure_ascii=False),
        "review_status": "approved",
    },
    {
        "task_type": "cv_analysis",
        "source": "curated_golden_v1",
        "source_group": "grp_hr_01",
        "license": "internal-cc-by",
        "language": "vi",
        "industry": "hr",
        "job_role": "Chuyên viên Tuyển dụng",
        "experience_level": "junior",
        "difficulty": 2,
        "input_text": "CV: 1.5 năm tuyển dụng khối kinh doanh, sử dụng TopCV và LinkedIn. JD: Yêu cầu tuyển dụng IT, tiếng Anh giao tiếp, quản lý pipeline ứng viên.",
        "expected_output": json.dumps({"matched": ["Tuyển dụng"], "missing": ["Tuyển dụng IT", "Tiếng Anh"], "evidence_based": True}, ensure_ascii=False),
        "review_status": "approved",
    },
]


class DatasetManager:
    """
    Full Dataset Management System:
    - Multi-format import (JSON, JSONL, CSV), schema validation, whitespace cleaning.
    - Deduplication via normalized content fingerprint.
    - Mandatory PII redaction before persistence.
    - Group-stratified train/val/test split (by source_group/candidate) to prevent data leakage.
    - Review workflow (pending -> approved/rejected) & HuggingFace JSONL exporter.
    """

    def __init__(self, storage_path: Path | None = None) -> None:
        self._lock = Lock()
        self._path = storage_path or (settings.DATASET_DIR / "datasets_registry.json")
        self._state: dict[str, Any] = {"version": "v1.0.0", "samples": []}
        self._load()
        if not self._state["samples"]:
            self.import_samples(CURATED_GOLDEN_SEED, actor="system_seed", auto_approve=True)

    def _load(self) -> None:
        if not self._path.exists():
            return
        try:
            self._state = json.loads(self._path.read_text(encoding="utf-8"))
        except Exception:
            self._state = {"version": "v1.0.0", "samples": []}

    def _save(self) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        self._path.write_text(json.dumps(self._state, ensure_ascii=False, indent=2), encoding="utf-8")

    def import_samples(
        self,
        raw_samples: list[dict[str, Any]],
        *,
        actor: str = "admin",
        auto_approve: bool = False,
    ) -> dict[str, Any]:
        imported = 0
        duplicates = 0
        rejected = 0
        errors: list[str] = []

        with self._lock:
            existing_fps = {s["fingerprint"] for s in self._state["samples"]}
            for idx, item in enumerate(raw_samples):
                missing = [f for f in REQUIRED_SAMPLE_FIELDS if not str(item.get(f) or "").strip()]
                if missing:
                    rejected += 1
                    errors.append(f"Row {idx}: thiếu trường bắt buộc {missing}")
                    continue

                clean_in, pii_in = redact_pii(str(item["input_text"]).strip())
                clean_out, pii_out = redact_pii(str(item["expected_output"]).strip())
                normalized = {
                    "id": f"ds_{uuid.uuid4().hex[:10]}",
                    "task_type": str(item["task_type"]).strip(),
                    "source": str(item.get("source") or "manual_import").strip(),
                    "source_group": str(item.get("source_group") or item.get("candidate_id") or f"grp_{uuid.uuid4().hex[:6]}").strip(),
                    "license": str(item.get("license") or "internal").strip(),
                    "language": str(item["language"]).strip().lower(),
                    "industry": str(item["industry"]).strip().lower(),
                    "job_role": str(item["job_role"]).strip(),
                    "experience_level": str(item["experience_level"]).strip().lower(),
                    "difficulty": int(item.get("difficulty") or 2),
                    "input_text": " ".join(clean_in.split()),
                    "expected_output": clean_out,
                    "pii_redacted_types": sorted(set(pii_in + pii_out)),
                    "review_status": item.get("review_status") if auto_approve and item.get("review_status") else ("approved" if auto_approve else "pending"),
                    "dataset_version": self._state["version"],
                    "split": "train",
                    "created_at": _iso_now(),
                }
                normalized["quality_score"] = _score_sample_quality(normalized)
                fp = _content_fingerprint(normalized)
                if fp in existing_fps:
                    duplicates += 1
                    continue
                normalized["fingerprint"] = fp
                existing_fps.add(fp)
                self._state["samples"].append(normalized)
                imported += 1

            self._assign_leak_free_splits_unlocked()
            self._save()

        if actor != "system_seed":
            telemetry.record_audit(
                actor=actor,
                action="import_dataset_samples",
                target=self._state["version"],
                metadata={"imported": imported, "duplicates": duplicates, "rejected": rejected},
            )
        return {"imported": imported, "duplicates": duplicates, "rejected": rejected, "errors": errors[:10]}

    def import_raw_text(self, *, fmt: str, content: str, actor: str = "admin") -> dict[str, Any]:
        fmt_l = fmt.lower().strip()
        if fmt_l == "jsonl":
            rows = [json.loads(line) for line in content.splitlines() if line.strip()]
        elif fmt_l == "json":
            parsed = json.loads(content)
            rows = parsed if isinstance(parsed, list) else [parsed]
        elif fmt_l == "csv":
            reader = csv.DictReader(io.StringIO(content))
            rows = list(reader)
        else:
            raise ValueError("Định dạng không hỗ trợ. Chỉ chấp nhận jsonl, json, csv.")
        return self.import_samples(rows, actor=actor)

    def _assign_leak_free_splits_unlocked(self) -> None:
        """Group-based deterministic split (70% train / 15% validation / 15% test) by source_group."""
        for sample in self._state["samples"]:
            bucket = int(hashlib.md5(sample["source_group"].encode("utf-8")).hexdigest()[:8], 16) % 100
            if bucket < 70:
                sample["split"] = "train"
            elif bucket < 85:
                sample["split"] = "validation"
            else:
                sample["split"] = "test"

    def review_sample(self, *, sample_id: str, status: str, actor: str) -> dict[str, Any]:
        if status not in {"approved", "rejected", "pending"}:
            raise ValueError("review_status phải là approved, rejected hoặc pending.")
        with self._lock:
            target = next((s for s in self._state["samples"] if s["id"] == sample_id), None)
            if not target:
                raise KeyError("Không tìm thấy sample.")
            target["review_status"] = status
            self._save()
            copy_target = dict(target)
        telemetry.record_audit(actor=actor, action="review_dataset_sample", target=sample_id, reason=f"status={status}")
        return copy_target

    def export_hf_jsonl(self, *, only_approved: bool = True, split: str | None = None) -> str:
        with self._lock:
            rows = list(self._state["samples"])
        lines = []
        for s in rows:
            if only_approved and s["review_status"] != "approved":
                continue
            if split and s["split"] != split:
                continue
            record = {
                "id": s["id"],
                "task_type": s["task_type"],
                "messages": [
                    {"role": "system", "content": f"InterviewLM task={s['task_type']} industry={s['industry']} role={s['job_role']} level={s['experience_level']}"},
                    {"role": "user", "content": s["input_text"]},
                    {"role": "assistant", "content": s["expected_output"]},
                ],
                "metadata": {
                    "industry": s["industry"],
                    "job_role": s["job_role"],
                    "experience_level": s["experience_level"],
                    "language": s["language"],
                    "split": s["split"],
                    "dataset_version": s["dataset_version"],
                },
            }
            lines.append(json.dumps(record, ensure_ascii=False))
        return "\n".join(lines)

    def get_summary(self, *, search: str = "", task_type: str = "", review_status: str = "") -> dict[str, Any]:
        q = search.strip().lower()
        with self._lock:
            all_rows = list(self._state["samples"])
            ver = self._state["version"]

        filtered = [
            s
            for s in all_rows
            if (not task_type or s["task_type"] == task_type)
            and (not review_status or s["review_status"] == review_status)
            and (not q or q in f"{s['industry']} {s['job_role']} {s['input_text']}".lower())
        ]
        splits = {"train": 0, "validation": 0, "test": 0}
        by_status = {"approved": 0, "pending": 0, "rejected": 0}
        for s in all_rows:
            splits[s["split"]] = splits.get(s["split"], 0) + 1
            by_status[s["review_status"]] = by_status.get(s["review_status"], 0) + 1

        return {
            "dataset_version": ver,
            "total_samples": len(all_rows),
            "splits": splits,
            "review_counts": by_status,
            "items": filtered[:100],
        }


dataset_manager = DatasetManager()
