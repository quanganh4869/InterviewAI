# INTERVIEWLM AI ENGINE — TÀI LIỆU KIẾN TRÚC, VẬN HÀNH & NGHIỆM THU (PHASES 01–10)

**Phiên bản:** 1.0.0  
**Cập nhật:** 2026-12-27  
**Kiến trúc:** Independent Modular Monolith AI Engine (`interviewlm/`) + GPU Inference Service (`vLLM`) + Platform Bridge (`backend/chat-backend`) + AI Administration Center (`frontend/src/pages/AdminAiEnginePage.jsx`).

---

## 1. Kiểm toán phần cứng thực tế & Các Blocker minh bạch (Phase 01)

| Hạng mục | Thực tế đo được trên máy local | Yêu cầu Production QLoRA / vLLM | Trạng thái |
| :--- | :--- | :--- | :---: |
| Hệ điều hành & Python | Windows 11 · Python `3.13.5` · 8 CPU cores · 37 GB trống đĩa D | Linux/Ubuntu 22.04+ khuyến nghị cho vLLM/bitsandbytes | **Local Dev OK** |
| GPU / VRAM | `NVIDIA GeForce GTX 1650 (4096 MiB / 4 GB VRAM)` | ≥ 16 GB VRAM (RTX 4090 / A10G / L40S) cho Qwen3-8B QLoRA | **Blocked (Hardware)** |
| PyTorch / CUDA | `torch 2.9.1+cpu` (`cuda_available=False`) | PyTorch CUDA 12.x + `bitsandbytes` + `vllm` | **Blocked (CUDA)** |
| ML Libraries | `transformers 5.22.2`, `peft 0.21.3`, `trl 1.17.1`, `sentence_transformers 5.1.2` | Đầy đủ cho pipeline QLoRA | **Installed** |
| Container / Infra Local | `docker` & `redis-server` chưa cài cục bộ | Docker Compose (PostgreSQL+pgvector, Redis, MinIO, vLLM, Prometheus) | **Fallback L1/Local OK** |

> **Nguyên tắc trung thực kỹ thuật:** Hệ thống **không** giả lập training thành công, **không** đánh dấu model là đã train khi chưa chạy trên GPU thật, và gắn nhãn rõ `provider="mock_local_dev", is_mock=True` ở chế độ local dev không có GPU.

---

## 2. Kiến trúc hệ thống & Luồng dữ liệu (System Design)

```mermaid
flowchart LR
    FE["Frontend Web App & Admin AI Center"] -->|JWT Bearer| BE["Platform Backend (chat-backend :8000)"]
    BE -->|Internal Key + X-Request-ID| ILM["InterviewLM AI Engine (:8002)"]
    ILM --> SEC["Security Guard: Injection + PII + Fairness"]
    ILM --> CACHE["Multi-Tier Cache (L1 LRU + Redis Fallback)"]
    ILM --> ENG["Core Engines: CV / JD / Question / Eval / Adaptive FSM"]
    ILM --> RAG["Knowledge Base & Hybrid RAG + Memory"]
    ILM --> QUEUE["Queue Manager / Celery (5 isolated queues)"]
    ILM --> INF["Inference Gateway (vLLM OpenAI API / Mock Local Dev)"]
    ILM --> MON["Structured Telemetry + Prometheus /metrics"]
    TRAIN["QLoRA SFT/DPO Trainer (GPU Host >=16GB)"] --> REG["Model Registry (Eval + Security Gate)"]
    REG --> INF
```

---

## 3. Database ERD (PostgreSQL + pgvector)
Schema đầy đủ gồm 23 bảng cốt lõi được định nghĩa tại [`interviewlm/migrations/001_interviewlm_schema.sql`](../migrations/001_interviewlm_schema.sql):
- **Candidate & CV/JD**: `ilm_candidate_profiles`, `ilm_cv_documents`, `ilm_cv_parsed_data`, `ilm_job_descriptions`, `ilm_cv_analyses`
- **Interview & Rubric**: `ilm_scoring_rubrics`, `ilm_interview_sessions`, `ilm_interview_questions`, `ilm_interview_answers`, `ilm_answer_evaluations`, `ilm_evaluation_reports`
- **Knowledge Base & RAG**: `ilm_knowledge_documents`, `ilm_knowledge_chunks` (`VECTOR(1024)` cho `BAAI/bge-m3`)
- **Models, Datasets & Training**: `ilm_ai_models`, `ilm_model_versions`, `ilm_model_adapters`, `ilm_datasets`, `ilm_dataset_samples`, `ilm_training_jobs`, `ilm_prompt_templates`
- **Observability, Audit & Security**: `ilm_ai_requests`, `ilm_audit_logs`, `ilm_security_events`, `ilm_user_feedback`

---

## 4. Hướng dẫn Training QLoRA trên GPU Cloud/Server (Phase 07)

1. Chuẩn bị máy chủ Linux có GPU NVIDIA ≥ 16 GB VRAM (khuyến nghị RTX 4090 24 GB hoặc A10G 24 GB) và tối thiểu 500–1.000 mẫu đã duyệt (`review_status=approved`) trong Dataset Management.
2. Cài đặt dependencies GPU:
   ```bash
   pip install torch transformers peft trl bitsandbytes datasets accelerate mlflow
   ```
3. Chạy QLoRA SFT cho `Qwen/Qwen3-8B` (tự động kiểm tra pre-flight GPU/VRAM trước khi chạy):
   ```bash
   python -m interviewlm.scripts.run_qlora_training \
     --job-id qwen3_8b_sft_v1 \
     --base-model Qwen/Qwen3-8B \
     --lora-r 16 --lora-alpha 32 --epochs 3 --batch-size 2 --grad-accum 8
   ```
4. Khởi chạy hạ tầng Production với GPU vLLM:
   ```bash
   docker compose -f interviewlm/infrastructure/docker-compose.yml --profile gpu up -d
   ```

---

## 5. Báo cáo Bảo mật, Công bằng & Kiểm thử (Phases 09–10)

| Nhóm kiểm thử | Phạm vi xác minh | Kết quả |
| :--- | :--- | :---: |
| Security & Privacy | Prompt Injection Defense (CV/JD/Answer), PII Redaction (Email, SĐT VN, CCCD 12 số, Secret), MIME/Size Upload Guard, Cross-User Session `403`, Signed URL owner check | **Pass** |
| Cache & Queue Resilience | User-isolated cache keys (chống rò rỉ giữa user), không cache lỗi, chặn xóa wildcard `*`, Redis fallback sang L1, Queue idempotency + Retry + DLQ | **Pass** |
| Dataset Integrity | Import JSON/JSONL/CSV, deduplication, PII redaction, **Group-stratified split** (cùng `source_group` không bao giờ nằm cả train lẫn test), HF JSONL export | **Pass** |
| Fairness & Evaluation Gate | Demographic Bias Invariance (Nam/25t vs Nữ/42t cùng năng lực → `bias_delta = 0.0`), Duplicate Question Rate (`< 0.60`), Deterministic Backend Weighted Score | **Pass** |
| Real GPU QLoRA Training & vLLM Serving | Chưa chạy được trên máy local do GTX 1650 chỉ có 4 GB VRAM và PyTorch CPU-only | **Blocked (GPU Hardware)** |
| Load Test (Locust) & Live Docker Staging | Chưa cài `docker` / `redis-server` trên máy Windows hiện tại | **Not Tested (Infra Local)** |
