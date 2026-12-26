-- InterviewLM AI Engine — PostgreSQL + pgvector Core Schema (Migration 001)
-- Covers all entities required in Master Prompt Section 17.
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS ilm_candidate_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    industry_id VARCHAR(64),
    target_role VARCHAR(200),
    experience_level VARCHAR(32),
    competency_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
    consent_for_training BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_cv_documents (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    storage_key VARCHAR(512) NOT NULL UNIQUE,
    filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(128) NOT NULL,
    size_bytes BIGINT NOT NULL,
    sha256_checksum VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_cv_parsed_data (
    id BIGSERIAL PRIMARY KEY,
    cv_document_id BIGINT NOT NULL REFERENCES ilm_cv_documents(id) ON DELETE CASCADE,
    parser_version VARCHAR(32) NOT NULL,
    language VARCHAR(16) NOT NULL,
    structured_json JSONB NOT NULL,
    pii_redacted BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_job_descriptions (
    id BIGSERIAL PRIMARY KEY,
    owner_user_id BIGINT,
    title VARCHAR(255) NOT NULL,
    industry VARCHAR(100) NOT NULL,
    level VARCHAR(32) NOT NULL,
    parsed_json JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_cv_analyses (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    cv_document_id BIGINT REFERENCES ilm_cv_documents(id) ON DELETE SET NULL,
    jd_id BIGINT REFERENCES ilm_job_descriptions(id) ON DELETE SET NULL,
    model_version VARCHAR(128) NOT NULL,
    prompt_version VARCHAR(64) NOT NULL,
    role_fit_score NUMERIC(5,2) NOT NULL,
    result_json JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_scoring_rubrics (
    id BIGSERIAL PRIMARY KEY,
    rubric_id VARCHAR(64) NOT NULL,
    version VARCHAR(32) NOT NULL,
    question_types JSONB NOT NULL,
    criteria_json JSONB NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (rubric_id, version)
);

CREATE TABLE IF NOT EXISTS ilm_interview_sessions (
    id VARCHAR(64) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    state VARCHAR(32) NOT NULL,
    industry VARCHAR(100) NOT NULL,
    target_role VARCHAR(200) NOT NULL,
    experience_level VARCHAR(32) NOT NULL,
    current_difficulty SMALLINT NOT NULL DEFAULT 2,
    context_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_interview_questions (
    id VARCHAR(64) PRIMARY KEY,
    session_id VARCHAR(64) NOT NULL REFERENCES ilm_interview_sessions(id) ON DELETE CASCADE,
    competency_id VARCHAR(64) NOT NULL,
    difficulty SMALLINT NOT NULL,
    question_type VARCHAR(32) NOT NULL,
    question_text TEXT NOT NULL,
    rubric_id VARCHAR(64) NOT NULL,
    is_follow_up BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_interview_answers (
    id BIGSERIAL PRIMARY KEY,
    session_id VARCHAR(64) NOT NULL REFERENCES ilm_interview_sessions(id) ON DELETE CASCADE,
    question_id VARCHAR(64) NOT NULL REFERENCES ilm_interview_questions(id) ON DELETE CASCADE,
    answer_text TEXT NOT NULL,
    duration_seconds INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_answer_evaluations (
    id BIGSERIAL PRIMARY KEY,
    answer_id BIGINT NOT NULL REFERENCES ilm_interview_answers(id) ON DELETE CASCADE,
    rubric_id VARCHAR(64) NOT NULL,
    rubric_version VARCHAR(32) NOT NULL,
    final_score_100 NUMERIC(5,2) NOT NULL,
    confidence NUMERIC(4,3) NOT NULL,
    criteria_json JSONB NOT NULL,
    feedback_json JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_evaluation_reports (
    id BIGSERIAL PRIMARY KEY,
    session_id VARCHAR(64) NOT NULL UNIQUE REFERENCES ilm_interview_sessions(id) ON DELETE CASCADE,
    overall_score NUMERIC(5,2) NOT NULL,
    report_json JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_knowledge_documents (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(64) NOT NULL,
    industry VARCHAR(100),
    source VARCHAR(255),
    doc_version VARCHAR(32) NOT NULL DEFAULT '1.0',
    indexing_status VARCHAR(32) NOT NULL DEFAULT 'indexed',
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_knowledge_chunks (
    id VARCHAR(64) PRIMARY KEY,
    document_id VARCHAR(64) NOT NULL REFERENCES ilm_knowledge_documents(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    chunk_version VARCHAR(32) NOT NULL DEFAULT '1.0',
    content TEXT NOT NULL,
    metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    embedding VECTOR(1024),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_ai_models (
    id BIGSERIAL PRIMARY KEY,
    model_id VARCHAR(128) NOT NULL UNIQUE,
    hf_repo VARCHAR(255) NOT NULL,
    license VARCHAR(64) NOT NULL,
    training_status VARCHAR(32) NOT NULL,
    deployment_status VARCHAR(32) NOT NULL,
    config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_model_versions (
    id BIGSERIAL PRIMARY KEY,
    model_id VARCHAR(128) NOT NULL REFERENCES ilm_ai_models(model_id) ON DELETE CASCADE,
    version VARCHAR(64) NOT NULL,
    dataset_version VARCHAR(64),
    checkpoint_path VARCHAR(512),
    metrics_json JSONB,
    eval_gate_passed BOOLEAN NOT NULL DEFAULT FALSE,
    security_gate_passed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (model_id, version)
);

CREATE TABLE IF NOT EXISTS ilm_model_adapters (
    id BIGSERIAL PRIMARY KEY,
    adapter_id VARCHAR(128) NOT NULL UNIQUE,
    base_model_id VARCHAR(128) NOT NULL,
    task_type VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL,
    checkpoint_path VARCHAR(512),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_datasets (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    version VARCHAR(32) NOT NULL,
    sample_count INTEGER NOT NULL DEFAULT 0,
    metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_dataset_samples (
    id VARCHAR(64) PRIMARY KEY,
    dataset_id VARCHAR(64) NOT NULL REFERENCES ilm_datasets(id) ON DELETE CASCADE,
    task_type VARCHAR(64) NOT NULL,
    industry VARCHAR(100) NOT NULL,
    job_role VARCHAR(150) NOT NULL,
    experience_level VARCHAR(32) NOT NULL,
    language VARCHAR(16) NOT NULL,
    split VARCHAR(16) NOT NULL DEFAULT 'train',
    review_status VARCHAR(32) NOT NULL DEFAULT 'pending',
    quality_score NUMERIC(4,2),
    payload_json JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_training_jobs (
    id VARCHAR(64) PRIMARY KEY,
    base_model VARCHAR(255) NOT NULL,
    dataset_version VARCHAR(64) NOT NULL,
    method VARCHAR(32) NOT NULL DEFAULT 'qlora_sft',
    status VARCHAR(32) NOT NULL,
    config_json JSONB NOT NULL,
    metrics_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    hardware_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_prompt_templates (
    id BIGSERIAL PRIMARY KEY,
    task_type VARCHAR(64) NOT NULL,
    version VARCHAR(64) NOT NULL,
    system_prompt TEXT NOT NULL,
    output_contract TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (task_type, version)
);

CREATE TABLE IF NOT EXISTS ilm_ai_requests (
    id BIGSERIAL PRIMARY KEY,
    request_id VARCHAR(64) NOT NULL,
    user_id BIGINT,
    task_type VARCHAR(64) NOT NULL,
    model_version VARCHAR(128) NOT NULL,
    prompt_version VARCHAR(64) NOT NULL,
    rubric_version VARCHAR(64),
    input_tokens INTEGER NOT NULL DEFAULT 0,
    output_tokens INTEGER NOT NULL DEFAULT 0,
    cache_hit BOOLEAN NOT NULL DEFAULT FALSE,
    total_ms NUMERIC(10,2) NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL,
    error_code VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    target VARCHAR(255) NOT NULL,
    reason TEXT,
    metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_security_events (
    id BIGSERIAL PRIMARY KEY,
    request_id VARCHAR(64),
    severity VARCHAR(32) NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    detail TEXT NOT NULL,
    user_id BIGINT,
    source_ip INET,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ilm_user_feedback (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    session_id VARCHAR(64),
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ilm_ai_requests_req_id ON ilm_ai_requests(request_id);
CREATE INDEX IF NOT EXISTS idx_ilm_ai_requests_created ON ilm_ai_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ilm_dataset_samples_split ON ilm_dataset_samples(dataset_id, split, review_status);
CREATE INDEX IF NOT EXISTS idx_ilm_sessions_user ON ilm_interview_sessions(user_id, updated_at DESC);
