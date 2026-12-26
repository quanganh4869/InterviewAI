from __future__ import annotations

import json
import subprocess
import uuid
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any

from pydantic import BaseModel, Field

from interviewlm.config import settings
from interviewlm.datasets.manager import dataset_manager
from interviewlm.monitoring.telemetry import telemetry


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class QLoRATrainingConfig(BaseModel):
    base_model: str = Field(default="Qwen/Qwen3-8B")
    dataset_version: str = Field(default="v1.0.0")
    method: str = Field(default="qlora_sft", pattern="^(qlora_sft|dpo)$")
    lora_r: int = Field(default=16, ge=4, le=128)
    lora_alpha: int = Field(default=32, ge=8, le=256)
    lora_dropout: float = Field(default=0.05, ge=0.0, le=0.5)
    learning_rate: float = Field(default=2e-4, gt=0.0, le=1e-2)
    epochs: int = Field(default=3, ge=1, le=20)
    batch_size: int = Field(default=2, ge=1, le=64)
    gradient_accumulation_steps: int = Field(default=8, ge=1, le=128)
    max_seq_length: int = Field(default=4096, ge=512, le=32768)
    precision: str = Field(default="bf16", pattern="^(bf16|fp16)$")
    seed: int = Field(default=42)
    min_approved_samples: int = Field(default=500, ge=1)


def inspect_training_hardware() -> dict[str, Any]:
    """Real hardware pre-flight inspection (NEVER fabricates GPU availability)."""
    info: dict[str, Any] = {
        "cuda_available": False,
        "torch_version": None,
        "gpu_name": None,
        "vram_total_gb": 0.0,
        "bitsandbytes_installed": False,
        "peft_installed": False,
        "trl_installed": False,
        "eligible_for_qlora_8b": False,
        "blockers": [],
    }
    try:
        import torch  # type: ignore

        info["torch_version"] = torch.__version__
        info["cuda_available"] = bool(torch.cuda.is_available())
        if torch.cuda.is_available():
            props = torch.cuda.get_device_properties(0)
            info["gpu_name"] = props.name
            info["vram_total_gb"] = round(props.total_memory / (1024**3), 2)
    except Exception:
        info["blockers"].append("PyTorch chưa được cài đặt.")

    if not info["gpu_name"]:
        try:
            out = subprocess.check_output(
                ["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader,nounits"],
                stderr=subprocess.STDOUT,
                timeout=3,
            ).decode("utf-8", errors="ignore").strip()
            if out:
                parts = [p.strip() for p in out.splitlines()[0].split(",")]
                info["gpu_name"] = parts[0]
                if len(parts) > 1 and parts[1].isdigit():
                    info["vram_total_gb"] = round(int(parts[1]) / 1024.0, 2)
        except Exception:
            pass

    for pkg_name, key in [("bitsandbytes", "bitsandbytes_installed"), ("peft", "peft_installed"), ("trl", "trl_installed")]:
        try:
            __import__(pkg_name)
            info[key] = True
        except Exception:
            info[key] = False

    if not info["cuda_available"]:
        info["blockers"].append(
            f"PyTorch hiện tại không có CUDA (torch={info['torch_version']}). Cần cài bản PyTorch hỗ trợ CUDA."
        )
    if info["vram_total_gb"] < settings.MIN_TRAINING_VRAM_GB:
        info["blockers"].append(
            f"VRAM hiện tại ({info['vram_total_gb']} GB trên {info['gpu_name'] or 'CPU'}) không đủ tối thiểu "
            f"{settings.MIN_TRAINING_VRAM_GB} GB để fine-tune Qwen3-8B QLoRA."
        )
    if not info["bitsandbytes_installed"]:
        info["blockers"].append("Thiếu thư viện `bitsandbytes` cho 4-bit NF4 quantization.")

    info["eligible_for_qlora_8b"] = len(info["blockers"]) == 0
    return info


class TrainingStudioManager:
    """
    Manages Real QLoRA SFT / DPO Training Jobs, Pre-flight Hardware & Dataset Gates,
    Checkpoint Configs, and Reproducible Run Logs.
    STRICT INTEGRITY: Never simulates a completed training run when hardware/data gates fail.
    """

    def __init__(self, storage_path: Path | None = None) -> None:
        self._lock = Lock()
        self._path = storage_path or (settings.DATA_DIR / "training_jobs.json")
        self._jobs: list[dict[str, Any]] = []
        self._load()

    def _load(self) -> None:
        if not self._path.exists():
            return
        try:
            self._jobs = json.loads(self._path.read_text(encoding="utf-8"))
        except Exception:
            self._jobs = []

    def _save(self) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        self._path.write_text(json.dumps(self._jobs, ensure_ascii=False, indent=2), encoding="utf-8")

    def create_training_job(self, *, config: QLoRATrainingConfig, actor: str) -> dict[str, Any]:
        hw = inspect_training_hardware()
        ds = dataset_manager.get_summary()
        approved_count = ds["review_counts"].get("approved", 0)
        blockers = list(hw["blockers"])
        if approved_count < config.min_approved_samples:
            blockers.append(
                f"Dataset mới có {approved_count} mẫu đã duyệt (cần tối thiểu {config.min_approved_samples} mẫu chất lượng cao)."
            )

        job_id = f"train_{uuid.uuid4().hex[:10]}"
        status = "queued" if not blockers else "blocked_preflight"
        job = {
            "job_id": job_id,
            "status": status,
            "config": config.model_dump(),
            "hardware_snapshot": hw,
            "approved_dataset_samples": approved_count,
            "blockers": blockers,
            "metrics": None,
            "checkpoint_dir": str(settings.CHECKPOINT_DIR / job_id),
            "created_by": actor,
            "created_at": _iso_now(),
            "updated_at": _iso_now(),
            "cli_command_for_gpu_host": (
                f"python -m interviewlm.scripts.run_qlora_training --job-id {job_id} "
                f"--base-model {config.base_model} --lora-r {config.lora_r} --epochs {config.epochs}"
            ),
        }
        with self._lock:
            self._jobs.insert(0, job)
            self._save()

        telemetry.record_audit(
            actor=actor,
            action="create_training_job",
            target=job_id,
            reason=f"status={status} model={config.base_model}",
            metadata={"blockers_count": len(blockers)},
        )
        return dict(job)

    def cancel_job(self, *, job_id: str, actor: str) -> dict[str, Any]:
        with self._lock:
            job = next((j for j in self._jobs if j["job_id"] == job_id), None)
            if not job:
                raise KeyError("Không tìm thấy training job.")
            job["status"] = "cancelled"
            job["updated_at"] = _iso_now()
            self._save()
            snapshot = dict(job)
        telemetry.record_audit(actor=actor, action="cancel_training_job", target=job_id)
        return snapshot

    def list_jobs(self) -> dict[str, Any]:
        hw = inspect_training_hardware()
        with self._lock:
            jobs = list(self._jobs)
        return {
            "hardware": hw,
            "jobs": jobs,
            "total": len(jobs),
        }


training_manager = TrainingStudioManager()
