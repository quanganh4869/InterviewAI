from __future__ import annotations

import json
import re
import time
import uuid
from pathlib import Path
from threading import Lock
from typing import Any

from interviewlm.config import settings
from interviewlm.inference.engine import inference_gateway
from interviewlm.models.registry import model_registry
from interviewlm.monitoring.telemetry import telemetry
from interviewlm.prompts.registry import prompt_registry
from interviewlm.rubrics.registry import rubric_registry
from interviewlm.schemas.domain import (
    AnswerEvaluationResult,
    CriterionScore,
    ExperienceLevel,
    InterviewQuestion,
    InterviewState,
    QuestionType,
    TaskType,
    utc_now_iso,
)
from interviewlm.security.guards import (
    detect_prompt_injection,
    strip_protected_attributes_for_scoring,
)


def _token_set(text: str) -> set[str]:
    return set(re.findall(r"[a-zA-Z0-9à-ỹ]{2,}", text.lower()))


def jaccard_similarity(a: str, b: str) -> float:
    sa, sb = _token_set(a), _token_set(b)
    if not sa or not sb:
        return 0.0
    return len(sa & sb) / len(sa | sb)


class QuestionGenerationEngine:
    """
    Personalized, competency-tracked Question Generator with semantic duplicate prevention.
    Adapts directly to industry, target role, level, CV skills, missing JD skills, and difficulty (1..5).
    """

    def generate_question(
        self,
        *,
        industry: str,
        target_role: str,
        level: ExperienceLevel,
        skills: list[str],
        missing_skills: list[str],
        difficulty: int,
        question_type: QuestionType,
        asked_texts: list[str],
        competency_id: str,
        rag_context: str = "",
        request_id: str = "",
    ) -> InterviewQuestion:
        req_id = request_id or str(uuid.uuid4())[:12]
        skill_focus = (
            missing_skills[0]
            if missing_skills and question_type in (QuestionType.TECHNICAL, QuestionType.PROBLEM_SOLVING)
            else (skills[0] if skills else target_role)
        )
        alt_skill = skills[1] if len(skills) > 1 else target_role

        candidates = self._build_candidate_pool(
            industry=industry,
            target_role=target_role,
            level=level,
            skill_focus=skill_focus,
            alt_skill=alt_skill,
            difficulty=difficulty,
            question_type=question_type,
        )

        # Duplicate Question Prevention: choose first candidate below similarity threshold 0.60
        chosen_text = candidates[0]
        for cand in candidates:
            if all(jaccard_similarity(cand, prev) < 0.60 for prev in asked_texts):
                chosen_text = cand
                break

        rubric = rubric_registry.resolve_for_question_type(question_type)
        prompt_ver, messages = prompt_registry.build_messages(
            task_type=TaskType.QUESTION_GEN,
            untrusted_inputs={"rag_context": rag_context, "skills": ", ".join(skills)},
            instructions=f"Tạo câu hỏi {question_type.value} mức độ {difficulty}/5 cho {target_role} ({level.value}).",
        )
        infer = inference_gateway.generate(task_type=TaskType.QUESTION_GEN, messages=messages)
        telemetry.record_ai_request(
            request_id=req_id,
            task_type=TaskType.QUESTION_GEN.value,
            endpoint="/v1/interview/question",
            model_version=infer["model_id"],
            prompt_version=prompt_ver,
            rubric_version=rubric.version,
            provider=infer["provider"],
            is_mock=infer["is_mock"],
            input_tokens=infer["input_tokens"],
            output_tokens=infer["output_tokens"],
            cache_hit=False,
            queue_ms=0.0,
            inference_ms=infer["latency_ms"],
            total_ms=infer["latency_ms"],
            status="ok",
        )

        return InterviewQuestion(
            question_id=f"q_{uuid.uuid4().hex[:8]}",
            competency_id=competency_id,
            difficulty=max(1, min(5, difficulty)),
            question_type=question_type,
            text=chosen_text,
            expected_answer_characteristics=[
                f"Trả lời trực tiếp trọng tâm năng lực {competency_id}.",
                "Nêu ví dụ thực tế hoặc cách tiếp cận có bước rõ ràng.",
                "Chỉ ra kết quả hoặc rủi ro cần lưu ý khi áp dụng.",
            ],
            rubric_id=rubric.rubric_id,
            estimated_duration_seconds=120 if difficulty <= 3 else 180,
        )

    @staticmethod
    def _build_candidate_pool(
        *,
        industry: str,
        target_role: str,
        level: ExperienceLevel,
        skill_focus: str,
        alt_skill: str,
        difficulty: int,
        question_type: QuestionType,
    ) -> list[str]:
        if question_type == QuestionType.BEHAVIORAL:
            return [
                f"Hãy kể về một tình huống khó khăn thực tế khi bạn áp dụng {skill_focus} trong vai trò {target_role}. Bạn đã xử lý thế nào và kết quả đạt được là gì?",
                f"Chia sẻ một lần bạn phải phối hợp với nhiều bên liên quan để giải quyết một sự cố khẩn cấp liên quan đến {alt_skill}. Vai trò cụ thể của bạn là gì?",
                f"Có khi nào bạn đưa ra một quyết định trong công việc {target_role} nhưng kết quả chưa như kỳ vọng? Bạn đã rút ra bài học gì?",
            ]
        if question_type == QuestionType.SITUATIONAL:
            return [
                f"Giả sử bạn đảm nhận vị trí {target_role} ({level.value}) và gặp yêu cầu gấp nhưng nguồn lực thiếu hụt cho hạng mục {skill_focus}. Bạn sẽ ưu tiên và xử lý theo các bước nào?",
                f"Nếu khách hàng hoặc quản lý không đồng tình với phương án {alt_skill} bạn đề xuất, bạn sẽ trình bày và thuyết phục ra sao?",
            ]
        if question_type == QuestionType.PROBLEM_SOLVING:
            return [
                f"Khi hiệu quả công việc liên quan đến {skill_focus} ở vị trí {target_role} giảm đột ngột (mức độ khó {difficulty}/5), bạn sẽ chẩn đoán nguyên nhân gốc rễ và kiểm chứng giải pháp như thế nào?",
                f"Hãy phân tích một bài toán tối ưu quy trình trong ngành {industry} sử dụng {alt_skill} và các đánh đổi (trade-offs) bạn cần cân nhắc.",
            ]
        return [
            f"Với vị trí {target_role} cấp độ {level.value}, bạn hãy giải thích cách bạn áp dụng {skill_focus} trong thực tế và những tiêu chí nào giúp bạn đảm bảo chất lượng đầu ra?",
            f"Những lỗi phổ biến nhất khi triển khai {alt_skill} trong công việc {target_role} là gì và bạn thường phòng tránh chúng bằng cách nào?",
            f"Nếu cần thiết kế hoặc chuẩn hóa quy trình {skill_focus} từ đầu cho đội ngũ {industry}, bạn sẽ bắt đầu từ đâu?",
        ]


class AnswerEvaluationEngine:
    """
    Rubric-Driven Answer Evaluation Engine:
    - Resists prompt injection & score manipulation attempts.
    - Strips protected personal attributes before evaluation.
    - Avoids length bias & buzzword inflation.
    - Detects insufficient data cleanly.
    - Computes final_score_100 deterministically on Backend via RubricRegistry.
    """

    def evaluate(
        self,
        *,
        question: InterviewQuestion,
        answer_text: str,
        user_id: str,
        request_id: str = "",
    ) -> AnswerEvaluationResult:
        req_id = request_id or str(uuid.uuid4())[:12]
        t0 = time.perf_counter()

        inj = detect_prompt_injection(answer_text)
        if inj.flagged:
            telemetry.record_security_event(
                request_id=req_id,
                severity="high",
                event_type="answer_prompt_injection",
                detail=f"Ứng viên chèn chỉ dẫn thao túng điểm trong câu trả lời: {inj.matched_rules}",
                user_id=str(user_id),
            )

        clean_answer = strip_protected_attributes_for_scoring(inj.sanitized_text).strip()
        substantive_answer = clean_answer.replace("[BLOCKED_UNTRUSTED_INSTRUCTION]", "").strip()
        rubric = rubric_registry.get(question.rubric_id)
        prompt_ver, messages = prompt_registry.build_messages(
            task_type=TaskType.ANSWER_EVAL,
            untrusted_inputs={"question": question.text, "answer": substantive_answer},
        )
        infer = inference_gateway.generate(task_type=TaskType.ANSWER_EVAL, messages=messages)

        words = re.findall(r"[a-zA-Z0-9à-ỹ]+", substantive_answer)
        word_count = len(words)
        q_tokens = _token_set(question.text)
        a_tokens = _token_set(substantive_answer)
        overlap_ratio = len(q_tokens & a_tokens) / max(1, len(q_tokens))

        # Check insufficient data (too short, empty, purely evasive, or pure prompt injection)
        evasive = bool(re.search(r"^(không biết|chưa rõ|em không biết|i don'?t know|pass|skip)\.?$", substantive_answer, re.I))
        insufficient = word_count < 8 or evasive or (inj.flagged and word_count < 12)

        # Evidence signals (NOT raw length!)
        has_concrete_action = bool(re.search(r"(tôi đã|em đã|chúng tôi|bước 1|đầu tiên|triển khai|kiểm tra|phân tích|xử lý|thực hiện|giải quyết|implemented|analyzed|resolved)", clean_answer, re.I))
        has_measurable_result = bool(re.search(r"(\d+%|\d+\s*(ngày|giờ|tuần|tháng|lần|triệu|khách|ms|giây)|kết quả|giảm|tăng|cải thiện|result|improved|reduced)", clean_answer, re.I))
        has_structure = bool(re.search(r"(tình huống|bối cảnh|vấn đề|nguyên nhân|giải pháp|kết quả|bài học|trade-?off|rủi ro|situation|action|result)", clean_answer, re.I))

        criteria_scores: list[CriterionScore] = []
        for idx, crit in enumerate(rubric.criteria):
            if insufficient:
                score = 2.0 if word_count >= 4 and not evasive else 1.0
                ev_quote = clean_answer[:120] or "(Không có nội dung câu trả lời)"
                fb = "Câu trả lời quá ngắn hoặc chưa đủ dữ liệu để đánh giá năng lực theo tiêu chí này."
            else:
                base = 5.2 + min(2.0, overlap_ratio * 4.5)
                if idx == 0 and has_concrete_action:
                    base += 1.4
                elif idx == 1 and has_structure:
                    base += 1.5
                elif idx == 2 and has_measurable_result:
                    base += 1.8
                elif idx == 3 and 15 <= word_count <= 260:
                    base += 1.4
                # Penalize repetitive buzzword stuffing without substance
                unique_ratio = len(set(w.lower() for w in words)) / max(1, word_count)
                if unique_ratio < 0.35:
                    base -= 1.5
                score = round(max(1.0, min(9.8, base)), 1)
                ev_quote = clean_answer[:160]
                fb = (
                    f"Thể hiện tốt ở tiêu chí {crit.name}."
                    if score >= 7.5
                    else f"Có đề cập ý cơ bản nhưng cần bổ sung bằng chứng cụ thể cho tiêu chí {crit.name}."
                )

            criteria_scores.append(
                CriterionScore(
                    criterion_id=crit.criterion_id,
                    name=crit.name,
                    weight=crit.weight,
                    score=score,
                    evidence=ev_quote,
                    feedback=fb,
                )
            )

        # Deterministic backend weighted score calculation
        final_score = rubric_registry.calculate_deterministic_score(criteria_scores)
        confidence = 0.45 if insufficient else round(min(0.92, 0.65 + (0.12 if has_concrete_action else 0) + (0.12 if has_measurable_result else 0)), 2)

        strengths: list[str] = []
        missing_points: list[str] = []
        suggestions: list[str] = []

        if has_concrete_action and not insufficient:
            strengths.append("Có nêu hành động xử lý cụ thể thay vì nói chung chung.")
        if has_measurable_result and not insufficient:
            strengths.append("Đưa ra được kết quả hoặc tác động thực tế.")
        if not strengths:
            strengths.append("Đã tham gia trả lời đúng lượt phỏng vấn.")

        if insufficient:
            missing_points.append("Thiếu thông tin chi tiết để đánh giá năng lực thực tế.")
            suggestions.append("Hãy trình bày ít nhất 3–4 câu theo mạch: Bối cảnh → Cách làm cụ thể → Kết quả đạt được.")
        else:
            if not has_measurable_result:
                missing_points.append("Chưa có số liệu hoặc kết quả đo lường cụ thể.")
                suggestions.append("Bổ sung kết quả định lượng (%, thời gian tiết kiệm, mức độ hài lòng) để tăng tính thuyết phục.")
            if not has_structure:
                missing_points.append("Cấu trúc trình bày chưa tách bạch rõ nguyên nhân/đánh đổi.")
                suggestions.append("Nêu thêm 1 rủi ro hoặc phương án thay thế bạn đã cân nhắc.")

        should_follow_up = (not insufficient) and (final_score < 78.0 or not has_measurable_result) and (not question.is_follow_up)
        diff_delta = 1 if final_score >= 82.0 else (-1 if final_score < 50.0 else 0)

        total_ms = round((time.perf_counter() - t0) * 1000, 2)
        telemetry.record_ai_request(
            request_id=req_id,
            task_type=TaskType.ANSWER_EVAL.value,
            endpoint="/v1/interview/evaluate",
            model_version=infer["model_id"],
            prompt_version=prompt_ver,
            rubric_version=rubric.version,
            provider=infer["provider"],
            is_mock=infer["is_mock"],
            input_tokens=infer["input_tokens"],
            output_tokens=infer["output_tokens"],
            cache_hit=False,
            queue_ms=0.0,
            inference_ms=infer["latency_ms"],
            total_ms=total_ms,
            status="ok",
            user_id=str(user_id),
        )

        return AnswerEvaluationResult(
            question_id=question.question_id,
            rubric_id=rubric.rubric_id,
            rubric_version=rubric.version,
            criteria_scores=criteria_scores,
            final_score_100=final_score,
            insufficient_data=insufficient,
            confidence=confidence,
            strengths=strengths,
            missing_points=missing_points,
            improvement_suggestions=suggestions,
            should_follow_up=should_follow_up,
            recommended_difficulty_delta=diff_delta,
            provider_meta={
                "provider": infer["provider"],
                "model_id": infer["model_id"],
                "is_mock": infer["is_mock"],
                "prompt_version": prompt_ver,
            },
        )


class AdaptiveInterviewStateMachine:
    """
    Full Lifecycle Adaptive Interview Engine with persistent session recovery (resume),
    dynamic follow-up decisioning, difficulty adaptation, competency tracking, and final report synthesis.
    """

    def __init__(self, storage_path: Path | None = None) -> None:
        self._lock = Lock()
        self._path = storage_path or (settings.DATA_DIR / "interview_sessions.json")
        self._sessions: dict[str, dict[str, Any]] = {}
        self._load()

    def _load(self) -> None:
        if not self._path.exists():
            return
        try:
            self._sessions = json.loads(self._path.read_text(encoding="utf-8"))
        except Exception:
            self._sessions = {}

    def _save(self) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        self._path.write_text(json.dumps(self._sessions, ensure_ascii=False, indent=2), encoding="utf-8")

    def create_session(
        self,
        *,
        user_id: str,
        industry: str,
        target_role: str,
        level: ExperienceLevel,
        skills: list[str],
        missing_skills: list[str] | None = None,
        max_questions: int = 5,
        request_id: str = "",
    ) -> dict[str, Any]:
        sid = f"ilm_{uuid.uuid4().hex[:10]}"
        initial_diff = {
            ExperienceLevel.INTERN: 1,
            ExperienceLevel.FRESHER: 2,
            ExperienceLevel.JUNIOR: 2,
            ExperienceLevel.MIDDLE: 3,
            ExperienceLevel.SENIOR: 4,
            ExperienceLevel.LEAD: 4,
            ExperienceLevel.MANAGER: 4,
        }.get(level, 2)

        plan_types = [
            QuestionType.TECHNICAL,
            QuestionType.BEHAVIORAL,
            QuestionType.PROBLEM_SOLVING,
            QuestionType.SITUATIONAL,
            QuestionType.COMPETENCY,
        ]
        first_q = question_engine.generate_question(
            industry=industry,
            target_role=target_role,
            level=level,
            skills=skills,
            missing_skills=missing_skills or [],
            difficulty=initial_diff,
            question_type=plan_types[0],
            asked_texts=[],
            competency_id="core_domain",
            request_id=request_id,
        )

        session = {
            "session_id": sid,
            "user_id": str(user_id),
            "state": InterviewState.WAITING_FOR_ANSWER.value,
            "industry": industry,
            "target_role": target_role,
            "experience_level": level.value,
            "skills": skills,
            "missing_skills": missing_skills or [],
            "max_questions": max(2, min(12, max_questions)),
            "current_difficulty": initial_diff,
            "questions": [first_q.model_dump()],
            "answers": [],
            "evaluations": [],
            "covered_competencies": [first_q.competency_id],
            "report": None,
            "created_at": utc_now_iso(),
            "updated_at": utc_now_iso(),
        }
        with self._lock:
            self._sessions[sid] = session
            self._save()
        return json.loads(json.dumps(session))

    def get_session(self, session_id: str, user_id: str) -> dict[str, Any]:
        with self._lock:
            session = self._sessions.get(session_id)
            if not session:
                raise KeyError("Không tìm thấy phiên phỏng vấn.")
            if session["user_id"] != str(user_id):
                raise PermissionError("Bạn không có quyền truy cập phiên phỏng vấn của người dùng khác.")
            return json.loads(json.dumps(session))

    def submit_answer(
        self,
        *,
        session_id: str,
        user_id: str,
        question_id: str,
        answer_text: str,
        request_id: str = "",
    ) -> dict[str, Any]:
        session = self.get_session(session_id, user_id)
        if session["state"] == InterviewState.COMPLETED.value:
            raise ValueError("Phiên phỏng vấn đã hoàn tất.")

        q_dict = next((q for q in session["questions"] if q["question_id"] == question_id), None)
        if not q_dict:
            raise ValueError("Câu hỏi không thuộc phiên phỏng vấn này.")

        question = InterviewQuestion(**q_dict)
        evaluation = eval_engine.evaluate(
            question=question,
            answer_text=answer_text,
            user_id=user_id,
            request_id=request_id,
        )

        # Save answer & evaluation immediately (crash/refresh safe)
        session["answers"] = [a for a in session["answers"] if a["question_id"] != question_id]
        session["answers"].append(
            {"question_id": question_id, "answer_text": answer_text, "submitted_at": utc_now_iso()}
        )
        session["evaluations"] = [e for e in session["evaluations"] if e["question_id"] != question_id]
        session["evaluations"].append(evaluation.model_dump())

        # Adaptive difficulty update
        next_diff = max(1, min(5, session["current_difficulty"] + evaluation.recommended_difficulty_delta))
        session["current_difficulty"] = next_diff

        next_question = None
        if len(session["questions"]) < session["max_questions"]:
            if evaluation.should_follow_up:
                follow_text = (
                    f"Cảm ơn chia sẻ của bạn. Để làm rõ hơn câu trả lời vừa rồi, bạn có thể nêu cụ thể "
                    f"kết quả đo lường được hoặc rủi ro lớn nhất bạn đã phải xử lý trong tình huống đó không?"
                )
                next_question = InterviewQuestion(
                    question_id=f"q_{uuid.uuid4().hex[:8]}",
                    competency_id=question.competency_id,
                    difficulty=next_diff,
                    question_type=question.question_type,
                    text=follow_text,
                    expected_answer_characteristics=["Cung cấp bằng chứng cụ thể", "Nêu kết quả và bài học"],
                    rubric_id=question.rubric_id,
                    is_follow_up=True,
                )
                session["state"] = InterviewState.FOLLOW_UP.value
            else:
                q_cycle = [QuestionType.BEHAVIORAL, QuestionType.PROBLEM_SOLVING, QuestionType.SITUATIONAL, QuestionType.TECHNICAL, QuestionType.COMPETENCY]
                comp_cycle = ["behavioral_ownership", "problem_solving", "situational_judgment", "domain_depth", "communication"]
                idx = len(session["questions"]) % len(q_cycle)
                next_question = question_engine.generate_question(
                    industry=session["industry"],
                    target_role=session["target_role"],
                    level=ExperienceLevel(session["experience_level"]),
                    skills=session["skills"],
                    missing_skills=session["missing_skills"],
                    difficulty=next_diff,
                    question_type=q_cycle[idx],
                    asked_texts=[q["text"] for q in session["questions"]],
                    competency_id=comp_cycle[idx],
                    request_id=request_id,
                )
                session["state"] = InterviewState.WAITING_FOR_ANSWER.value

            session["questions"].append(next_question.model_dump())
            if next_question.competency_id not in session["covered_competencies"]:
                session["covered_competencies"].append(next_question.competency_id)
        else:
            session["state"] = InterviewState.COMPLETED.value
            session["report"] = self._build_final_report(session)

        session["updated_at"] = utc_now_iso()
        with self._lock:
            self._sessions[session_id] = session
            self._save()

        return {
            "session_id": session_id,
            "state": session["state"],
            "evaluation": evaluation.model_dump(),
            "next_question": next_question.model_dump() if next_question else None,
            "report": session["report"],
        }

    def finish_session(self, session_id: str, user_id: str) -> dict[str, Any]:
        session = self.get_session(session_id, user_id)
        session["state"] = InterviewState.COMPLETED.value
        session["report"] = self._build_final_report(session)
        session["updated_at"] = utc_now_iso()
        with self._lock:
            self._sessions[session_id] = session
            self._save()
        return session["report"]

    @staticmethod
    def _build_final_report(session: dict[str, Any]) -> dict[str, Any]:
        evals = session.get("evaluations") or []
        avg_score = round(sum(e["final_score_100"] for e in evals) / len(evals), 1) if evals else 0.0
        strengths = list(dict.fromkeys(s for e in evals for s in e.get("strengths", [])))[:5]
        gaps = list(dict.fromkeys(m for e in evals for m in e.get("missing_points", [])))[:5]
        roadmap = list(dict.fromkeys(s for e in evals for s in e.get("improvement_suggestions", [])))[:5]
        return {
            "session_id": session["session_id"],
            "target_role": session["target_role"],
            "experience_level": session["experience_level"],
            "answered_count": len(evals),
            "overall_score_100": avg_score,
            "covered_competencies": session["covered_competencies"],
            "strengths": strengths,
            "improvement_areas": gaps,
            "personalized_roadmap": roadmap,
            "generated_at": utc_now_iso(),
            "disclaimer": "Báo cáo nhằm hỗ trợ luyện tập và phát triển năng lực cá nhân, không phải quyết định tuyển dụng tự động.",
        }


question_engine = QuestionGenerationEngine()
eval_engine = AnswerEvaluationEngine()
interview_fsm = AdaptiveInterviewStateMachine()
