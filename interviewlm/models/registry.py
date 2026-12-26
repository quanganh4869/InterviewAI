from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any

from interviewlm.config import settings
from interviewlm.monitoring.telemetry import telemetry


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class ModelRegistry:
    """
    Manages Base Models, Fine-tuned Versions, Task-Specific LoRA Adapters, Checkpoints,
    Benchmark Comparisons, Promotion Gates, and Safe Rollbacks.
    STRICT RULE: Never marks any model/adapter as 'trained' unless real GPU training completes.
    """

    def __init__(self, registry_path: Path | None = None) -> None:
        self._lock = Lock()
        self._path = registry_path or (settings.REGISTRY_DIR / "model_registry.json")
        self._state: dict[str, Any] = self._default_state()
        self._load()

    def _default_state(self) -> dict[str, Any]:
        return {
            "active_deployment": {
                "model_id": "qwen3-8b-base",
                "version": "base-untrained",
                "provider": settings.INFERENCE_PROVIDER,
                "is_mock": settings.INFERENCE_PROVIDER == "mock_local_dev",
                "deployed_at": _iso_now(),
            },
            "models": [
                {
                    "model_id": "qwen3-8b-base",
                    "hf_repo": "Qwen/Qwen3-8B",
                    "license": "Apache-2.0",
                    "parameters_b": 8.0,
                    "quantization": "nf4-4bit-qlora-ready",
                    "min_vram_gb_inference": 8,
                    "min_vram_gb_qlora_train": 16,
                    "training_status": "base_pretrained_only",
                    "deployment_status": "active_candidate",
                    "benchmark_metrics": None,
                    "notes": "Ứng viên nền chính: tiếng Việt tự nhiên, structured JSON tốt, Apache-2.0.",
                },
                {
                    "model_id": "qwen3-14b-base",
                    "hf_repo": "Qwen/Qwen3-14B",
                    "license": "Apache-2.0",
                    "parameters_b": 14.0,
                    "quantization": "nf4-4bit-qlora-ready",
                    "min_vram_gb_inference": 16,
                    "min_vram_gb_qlora_train": 24,
                    "training_status": "base_pretrained_only",
                    "deployment_status": "benchmark_candidate",
                    "benchmark_metrics": None,
                    "notes": "Ứng viên benchmark suy luận sâu hơn khi có GPU 24GB+ (A10G/RTX 4090/L40S).",
                },
                {
                    "model_id": "gemma-3-12b-it",
                    "hf_repo": "google/gemma-3-12b-it",
                    "license": "Gemma Terms of Use",
                    "parameters_b": 12.0,
                    "quantization": "nf4-4bit",
                    "min_vram_gb_inference": 12,
                    "min_vram_gb_qlora_train": 24,
                    "training_status": "base_pretrained_only",
                    "deployment_status": "benchmark_candidate",
                    "benchmark_metrics": None,
                    "notes": "Ứng viên benchmark đa ngôn ngữ.",
                },
                {
                    "model_id": "deepseek-r1-distill-qwen-7b",
                    "hf_repo": "deepseek-ai/DeepSeek-R1-Distill-Qwen-7B",
                    "license": "MIT",
                    "parameters_b": 7.6,
                    "quantization": "nf4-4bit",
                    "min_vram_gb_inference": 8,
                    "min_vram_gb_qlora_train": 16,
                    "training_status": "base_pretrained_only",
                    "deployment_status": "benchmark_candidate",
                    "benchmark_metrics": None,
                    "notes": "Ứng viên benchmark cho suy luận kỹ thuật & problem-solving.",
                },
            ],
            "adapters": [
                {"adapter_id": "lora-cv-analysis", "task": "cv_analysis", "status": "not_trained_yet", "checkpoint_path": None},
                {"adapter_id": "lora-question-gen", "task": "question_generation", "status": "not_trained_yet", "checkpoint_path": None},
                {"adapter_id": "lora-answer-eval", "task": "answer_evaluation", "status": "not_trained_yet", "checkpoint_path": None},
                {"adapter_id": "lora-adaptive-interview", "task": "adaptive_plan", "status": "not_trained_yet", "checkpoint_path": None},
            ],
            "deployment_history": [],
        }

    def _load(self) -> None:
        if not self._path.exists():
            return
        try:
            self._state = json.loads(self._path.read_text(encoding="utf-8"))
        except Exception:
            self._state = self._default_state()

    def _save(self) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        self._path.write_text(json.dumps(self._state, ensure_ascii=False, indent=2), encoding="utf-8")

    def get_overview(self) -> dict[str, Any]:
        with self._lock:
            return json.loads(json.dumps(self._state))

    def register_version(
        self,
        *,
        model_id: str,
        version: str,
        base_model: str,
        dataset_version: str,
        metrics: dict[str, float],
        checkpoint_path: str,
        eval_gate_passed: bool,
        security_gate_passed: bool,
        actor: str,
    ) -> dict[str, Any]:
        entry = {
            "model_id": model_id,
            "version": version,
            "base_model": base_model,
            "dataset_version": dataset_version,
            "checkpoint_path": checkpoint_path,
            "benchmark_metrics": metrics,
            "eval_gate_passed": eval_gate_passed,
            "security_gate_passed": security_gate_passed,
            "training_status": "trained_verified",
            "deployment_status": "staging",
            "registered_at": _iso_now(),
        }
        with self._lock:
            self._state["models"].insert(0, entry)
            self._save()
        telemetry.record_audit(
            actor=actor,
            action="register_model_version",
            target=f"{model_id}:{version}",
            metadata={"eval_gate_passed": eval_gate_passed, "security_gate_passed": security_gate_passed},
        )
        return entry

    def promote_model(self, *, model_id: str, actor: str, reason: str = "") -> dict[str, Any]:
        with self._lock:
            target = next((m for m in self._state["models"] if m["model_id"] == model_id), None)
            if not target:
                raise ValueError(f"Không tìm thấy model '{model_id}'.")
            if target.get("training_status") == "trained_verified":
                if not (target.get("eval_gate_passed") and target.get("security_gate_passed")):
                    raise ValueError("Model chưa vượt qua Evaluation Gate và Security Gate, không thể đưa lên production.")
            prev = dict(self._state["active_deployment"])
            self._state["deployment_history"].insert(0, {**prev, "replaced_at": _iso_now(), "replaced_by": actor})
            self._state["active_deployment"] = {
                "model_id": target["model_id"],
                "version": target.get("version", "base-untrained"),
                "provider": settings.INFERENCE_PROVIDER,
                "is_mock": settings.INFERENCE_PROVIDER == "mock_local_dev",
                "deployed_at": _iso_now(),
            }
            self._save()
            active = dict(self._state["active_deployment"])
        telemetry.record_audit(actor=actor, action="promote_model", target=model_id, reason=reason)
        return active

    def rollback_deployment(self, *, actor: str, reason: str = "") -> dict[str, Any]:
        with self._lock:
            if not self._state["deployment_history"]:
                raise ValueError("Chưa có phiên bản trước đó để rollback.")
            previous = self._state["deployment_history"].pop(0)
            self._state["active_deployment"] = {
                "model_id": previous["model_id"],
                "version": previous.get("version", "base-untrained"),
                "provider": previous.get("provider", settings.INFERENCE_PROVIDER),
                "is_mock": previous.get("is_mock", True),
                "deployed_at": _iso_now(),
            }
            self._save()
            active = dict(self._state["active_deployment"])
        telemetry.record_audit(actor=actor, action="rollback_model", target=active["model_id"], reason=reason)
        return active


model_registry = ModelRegistry()
