from __future__ import annotations

from pathlib import Path
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

INTERVIEWLM_ROOT = Path(__file__).resolve().parent


class InterviewLMSettings(BaseSettings):
    """Centralized, validated configuration for the InterviewLM AI Engine."""

    model_config = SettingsConfigDict(
        env_prefix="INTERVIEWLM_",
        env_file=str(INTERVIEWLM_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "InterviewLM AI Engine"
    API_VERSION: str = "v1"
    ENVIRONMENT: Literal["development", "staging", "production", "test"] = "development"
    HOST: str = "127.0.0.1"
    PORT: int = 8002
    CORS_ORIGINS: list[str] = Field(default_factory=lambda: ["http://localhost:3000", "http://localhost:5173"])

    # Security & API Auth
    INTERNAL_API_KEY: str = "dev-interviewlm-internal-key"
    MAX_UPLOAD_SIZE_MB: int = 10
    ALLOWED_MIME_TYPES: list[str] = Field(
        default_factory=lambda: [
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "text/plain",
            "image/png",
            "image/jpeg",
        ]
    )

    # Model & Inference Configuration
    BASE_MODEL_ID: str = "Qwen/Qwen3-8B"
    BENCHMARK_CANDIDATE_MODELS: list[str] = Field(
        default_factory=lambda: [
            "Qwen/Qwen3-8B",
            "Qwen/Qwen3-14B",
            "google/gemma-3-12b-it",
            "deepseek-ai/DeepSeek-R1-Distill-Qwen-7B",
        ]
    )
    INFERENCE_PROVIDER: Literal["vllm", "transformers", "mock_local_dev"] = "mock_local_dev"
    VLLM_BASE_URL: str = "http://127.0.0.1:8080/v1"
    VLLM_API_KEY: str = ""
    INFERENCE_TIMEOUT_SECONDS: float = 30.0
    MAX_CONCURRENT_INFERENCES: int = 8
    MAX_CONTEXT_TOKENS: int = 8192

    # Embedding & RAG
    EMBEDDING_MODEL_ID: str = "BAAI/bge-m3"
    RAG_TOP_K: int = 4
    RAG_MAX_TOKENS: int = 1200

    # Cache (L1 + Redis)
    REDIS_URL: str = ""
    CACHE_DEFAULT_TTL_SECONDS: int = 900
    CACHE_MAX_TTL_SECONDS: int = 86400
    CACHE_L1_MAX_ITEMS: int = 1024

    # Queue / Worker
    CELERY_BROKER_URL: str = ""
    CELERY_RESULT_BACKEND: str = ""
    JOB_MAX_RETRIES: int = 3
    JOB_TIMEOUT_SECONDS: int = 300

    # Storage & Data Directories
    DATA_DIR: Path = INTERVIEWLM_ROOT / "data"
    STORAGE_DIR: Path = INTERVIEWLM_ROOT / "data" / "object_storage"
    CHECKPOINT_DIR: Path = INTERVIEWLM_ROOT / "data" / "checkpoints"
    DATASET_DIR: Path = INTERVIEWLM_ROOT / "data" / "datasets"
    REGISTRY_DIR: Path = INTERVIEWLM_ROOT / "data" / "registry"

    # Hardware Minimums for Real Training
    MIN_TRAINING_VRAM_GB: float = 16.0


settings = InterviewLMSettings()
