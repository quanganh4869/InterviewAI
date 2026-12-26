from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from interviewlm.schemas.domain import CriterionScore, QuestionType


@dataclass(frozen=True)
class RubricCriterion:
    criterion_id: str
    name: str
    weight: float
    description: str


@dataclass(frozen=True)
class ScoringRubric:
    rubric_id: str
    version: str
    question_types: tuple[QuestionType, ...]
    criteria: tuple[RubricCriterion, ...]


RUBRICS: dict[str, ScoringRubric] = {
    "rubric_technical_v1": ScoringRubric(
        rubric_id="rubric_technical_v1",
        version="1.0.0",
        question_types=(QuestionType.TECHNICAL, QuestionType.PROBLEM_SOLVING, QuestionType.CASE_STUDY),
        criteria=(
            RubricCriterion("accuracy", "Tính chính xác chuyên môn", 0.35, "Khái niệm, quy trình, kỹ thuật chính xác và không sai bản chất."),
            RubricCriterion("reasoning", "Tư duy logic & giải quyết vấn đề", 0.25, "Phân tích nguyên nhân, đánh đổi (trade-offs) và hướng xử lý có hệ thống."),
            RubricCriterion("practicality", "Tính thực tế & bằng chứng", 0.25, "Nêu ví dụ dự án, số liệu hoặc kinh nghiệm áp dụng thực tế."),
            RubricCriterion("clarity", "Giao tiếp rõ ràng", 0.15, "Trình bày mạch lạc, đi thẳng trọng tâm, không lan man."),
        ),
    ),
    "rubric_behavioral_v1": ScoringRubric(
        rubric_id="rubric_behavioral_v1",
        version="1.0.0",
        question_types=(QuestionType.BEHAVIORAL, QuestionType.SITUATIONAL, QuestionType.LEADERSHIP),
        criteria=(
            RubricCriterion("star_structure", "Cấu trúc STAR (Hoàn cảnh–Nhiệm vụ–Hành động–Kết quả)", 0.30, "Trình bày rõ bối cảnh, vai trò cá nhân, hành động cụ thể và kết quả."),
            RubricCriterion("relevance", "Mức độ liên quan câu hỏi", 0.25, "Trả lời đúng trọng tâm tình huống được hỏi."),
            RubricCriterion("ownership_evidence", "Bằng chứng & bài học rút ra", 0.25, "Có kết quả đo lường hoặc bài học cải thiện rõ ràng."),
            RubricCriterion("communication", "Kỹ năng giao tiếp & ứng xử", 0.20, "Thái độ chuyên nghiệp, hợp tác và dễ hiểu."),
        ),
    ),
    "rubric_general_v1": ScoringRubric(
        rubric_id="rubric_general_v1",
        version="1.0.0",
        question_types=(QuestionType.COMPETENCY, QuestionType.COMMUNICATION, QuestionType.CULTURE),
        criteria=(
            RubricCriterion("relevance", "Đúng trọng tâm", 0.30, "Trả lời sát yêu cầu và bối cảnh nghề nghiệp."),
            RubricCriterion("completeness", "Độ đầy đủ", 0.30, "Bao phủ đủ các ý chính của câu hỏi."),
            RubricCriterion("practicality", "Tính thực tế", 0.25, "Gắn với kinh nghiệm hoặc tình huống nghề nghiệp cụ thể."),
            RubricCriterion("clarity", "Diễn đạt mạch lạc", 0.15, "Ngắn gọn, dễ hiểu, tự nhiên."),
        ),
    ),
}


class RubricRegistry:
    def resolve_for_question_type(self, q_type: QuestionType) -> ScoringRubric:
        for rubric in RUBRICS.values():
            if q_type in rubric.question_types:
                return rubric
        return RUBRICS["rubric_general_v1"]

    def get(self, rubric_id: str) -> ScoringRubric:
        return RUBRICS.get(rubric_id, RUBRICS["rubric_general_v1"])

    def list_rubrics(self) -> list[dict[str, Any]]:
        return [
            {
                "rubric_id": r.rubric_id,
                "version": r.version,
                "question_types": [qt.value for qt in r.question_types],
                "criteria": [
                    {"criterion_id": c.criterion_id, "name": c.name, "weight": c.weight}
                    for c in r.criteria
                ],
            }
            for r in RUBRICS.values()
        ]

    @staticmethod
    def calculate_deterministic_score(criteria_scores: list[CriterionScore]) -> float:
        """
        Backend deterministic weighted score formula (0..100).
        Never trust raw LLM-generated total scores; always recompute from validated criteria.
        """
        if not criteria_scores:
            return 0.0
        total_weight = sum(c.weight for c in criteria_scores)
        if total_weight <= 0:
            return 0.0
        weighted = sum(max(0.0, min(10.0, c.score)) * c.weight for c in criteria_scores)
        normalized_10 = weighted / total_weight
        return round(max(0.0, min(100.0, normalized_10 * 10.0)), 1)


rubric_registry = RubricRegistry()
