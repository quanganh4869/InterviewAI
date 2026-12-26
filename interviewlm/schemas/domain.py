from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Any, Literal

from pydantic import BaseModel, Field


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class TaskType(str, Enum):
    CV_PARSE = "cv_parse"
    CV_ANALYSIS = "cv_analysis"
    JD_ANALYSIS = "jd_analysis"
    QUESTION_GEN = "question_generation"
    ANSWER_EVAL = "answer_evaluation"
    FOLLOW_UP = "follow_up"
    ADAPTIVE_PLAN = "adaptive_plan"
    REPORT_SUMMARY = "report_summary"


class ExperienceLevel(str, Enum):
    INTERN = "intern"
    FRESHER = "fresher"
    JUNIOR = "junior"
    MIDDLE = "middle"
    SENIOR = "senior"
    LEAD = "lead"
    MANAGER = "manager"


class QuestionType(str, Enum):
    BEHAVIORAL = "behavioral"
    SITUATIONAL = "situational"
    TECHNICAL = "technical"
    COMPETENCY = "competency"
    PROBLEM_SOLVING = "problem_solving"
    CASE_STUDY = "case_study"
    LEADERSHIP = "leadership"
    COMMUNICATION = "communication"
    CULTURE = "culture"


class InterviewState(str, Enum):
    INITIALIZED = "initialized"
    INTRODUCED = "introduced"
    QUESTIONING = "questioning"
    WAITING_FOR_ANSWER = "waiting_for_answer"
    EVALUATING = "evaluating"
    FOLLOW_UP = "follow_up"
    COMPLETED = "completed"
    PAUSED = "paused"


class EvidenceItem(BaseModel):
    source: Literal["cv", "jd", "answer", "rag"]
    quote: str
    verification_status: Literal["claimed", "evidenced", "unverified", "missing"]


class ParsedCV(BaseModel):
    document_id: str
    language: Literal["vi", "en", "mixed"]
    raw_char_count: int
    education: list[str] = Field(default_factory=list)
    experiences: list[dict[str, Any]] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    projects: list[str] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)
    pii_redacted: bool = True


class ParsedJD(BaseModel):
    title: str
    industry: str
    level: ExperienceLevel
    responsibilities: list[str] = Field(default_factory=list)
    required_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    tools: list[str] = Field(default_factory=list)
    missing_jd_sections: list[str] = Field(default_factory=list)


class CVAnalysisResult(BaseModel):
    role_fit_score: float = Field(..., ge=0.0, le=100.0)
    fit_scope_disclaimer: str = (
        "Điểm số chỉ phản ánh mức độ phù hợp tham khảo với vị trí và mục tiêu luyện tập này, "
        "không phản ánh giá trị tổng thể của cá nhân."
    )
    matched_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    unverified_claims: list[str] = Field(default_factory=list)
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)
    evidence: list[EvidenceItem] = Field(default_factory=list)
    uncertainty_indicators: list[str] = Field(default_factory=list)
    actionable_recommendations: list[str] = Field(default_factory=list)
    provider_meta: dict[str, Any] = Field(default_factory=dict)


class InterviewQuestion(BaseModel):
    question_id: str
    competency_id: str
    difficulty: int = Field(..., ge=1, le=5)
    question_type: QuestionType
    text: str
    expected_answer_characteristics: list[str] = Field(default_factory=list)
    rubric_id: str
    estimated_duration_seconds: int = 120
    follow_up_strategy: str = "probe_evidence_and_tradeoffs"
    is_follow_up: bool = False


class CriterionScore(BaseModel):
    criterion_id: str
    name: str
    weight: float = Field(..., gt=0.0, le=1.0)
    score: float = Field(..., ge=0.0, le=10.0)
    evidence: str
    feedback: str


class AnswerEvaluationResult(BaseModel):
    question_id: str
    rubric_id: str
    rubric_version: str
    criteria_scores: list[CriterionScore]
    final_score_100: float = Field(..., ge=0.0, le=100.0)
    insufficient_data: bool = False
    confidence: float = Field(..., ge=0.0, le=1.0)
    strengths: list[str] = Field(default_factory=list)
    missing_points: list[str] = Field(default_factory=list)
    improvement_suggestions: list[str] = Field(default_factory=list)
    should_follow_up: bool = False
    recommended_difficulty_delta: int = Field(default=0, ge=-1, le=1)
    provider_meta: dict[str, Any] = Field(default_factory=dict)


class StandardAPIResponse(BaseModel):
    success: bool = True
    request_id: str
    data: Any = None
    message: str | None = None
    error_code: str | None = None
    meta: dict[str, Any] = Field(default_factory=dict)
