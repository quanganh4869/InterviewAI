from __future__ import annotations

import io
import re
import time
import uuid
from typing import Any

from interviewlm.cache.cache_manager import build_cache_key, cache_manager
from interviewlm.inference.engine import inference_gateway
from interviewlm.models.registry import model_registry
from interviewlm.monitoring.telemetry import telemetry
from interviewlm.prompts.registry import prompt_registry
from interviewlm.schemas.domain import (
    CVAnalysisResult,
    EvidenceItem,
    ExperienceLevel,
    ParsedCV,
    ParsedJD,
    TaskType,
)
from interviewlm.security.guards import (
    detect_prompt_injection,
    redact_pii,
    strip_protected_attributes_for_scoring,
)

# Multi-industry skill taxonomy & synonym normalization
SKILL_SYNONYMS: dict[str, str] = {
    "reactjs": "React",
    "react.js": "React",
    "react": "React",
    "typescript": "TypeScript",
    "javascript": "JavaScript",
    "python": "Python",
    "fastapi": "FastAPI",
    "postgresql": "PostgreSQL",
    "postgres": "PostgreSQL",
    "sql": "SQL",
    "docker": "Docker",
    "kubernetes": "Kubernetes",
    "aws": "AWS",
    "redis": "Redis",
    "machine learning": "Machine Learning",
    "deep learning": "Deep Learning",
    "power bi": "Power BI",
    "excel": "Excel",
    "crm": "CRM",
    "b2b": "Bán hàng B2B",
    "đàm phán": "Đàm phán",
    "chăm sóc khách hàng": "Chăm sóc khách hàng",
    "xử lý khiếu nại": "Xử lý khiếu nại",
    "kế toán tổng hợp": "Kế toán tổng hợp",
    "misa": "MISA",
    "báo cáo tài chính": "Báo cáo tài chính",
    "tuyển dụng": "Tuyển dụng",
    "c&b": "C&B",
    "seo": "SEO",
    "digital marketing": "Digital Marketing",
    "figma": "Figma",
    "ui/ux": "UI/UX",
    "logistics": "Logistics",
    "xuất nhập khẩu": "Xuất nhập khẩu",
    "quản lý dự án": "Quản lý dự án",
    "scrum": "Scrum/Agile",
    "agile": "Scrum/Agile",
    "tiếng anh": "Tiếng Anh",
    "ielts": "IELTS",
}

INDUSTRY_KEYWORDS: dict[str, tuple[str, ...]] = {
    "it-software": ("developer", "lập trình", "backend", "frontend", "react", "python", "fastapi", "software", "devops"),
    "data-ai": ("data", "ai", "machine learning", "nlp", "analyst", "power bi", "sql"),
    "sales": ("kinh doanh", "sales", "b2b", "doanh số", "tư vấn bán hàng", "crm"),
    "customer-service": ("chăm sóc khách hàng", "cskh", "tổng đài", "khiếu nại", "support"),
    "accounting": ("kế toán", "kiểm toán", "misa", "báo cáo tài chính", "thuế"),
    "marketing": ("marketing", "seo", "content", "truyền thông", "quảng cáo"),
    "hr": ("nhân sự", "tuyển dụng", "recruiter", "c&b", "hr"),
    "logistics": ("logistics", "xuất nhập khẩu", "kho vận", "chuỗi cung ứng"),
    "hospitality": ("lễ tân", "khách sạn", "du lịch", "nhà hàng", "f&b"),
    "design": ("thiết kế", "figma", "ui/ux", "graphic"),
}


def detect_language(text: str) -> str:
    vi_chars = len(re.findall(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]", text.lower()))
    en_words = len(re.findall(r"\b(the|and|with|experience|skills|responsible|develop|manage)\b", text.lower()))
    if vi_chars >= 6 and en_words >= 4:
        return "mixed"
    return "vi" if vi_chars >= 4 else "en"


def extract_normalized_skills(text: str) -> list[str]:
    lower = text.lower()
    found: list[str] = []
    for raw_key, canonical in SKILL_SYNONYMS.items():
        if re.search(rf"(?<!\w){re.escape(raw_key)}(?!\w)", lower):
            if canonical not in found:
                found.append(canonical)
    return found


def detect_industry(text: str) -> str:
    lower = text.lower()
    best_ind, best_hits = "general", 0
    for ind, kws in INDUSTRY_KEYWORDS.items():
        hits = sum(1 for kw in kws if kw in lower)
        if hits > best_hits:
            best_ind, best_hits = ind, hits
    return best_ind


def detect_experience_level(text: str) -> ExperienceLevel:
    lower = text.lower()
    if any(k in lower for k in ("manager", "trưởng phòng", "giám đốc")):
        return ExperienceLevel.MANAGER
    if any(k in lower for k in ("lead", "trưởng nhóm", "tech lead")):
        return ExperienceLevel.LEAD
    if any(k in lower for k in ("senior", "5 năm", "6 năm", "7 năm")):
        return ExperienceLevel.SENIOR
    if any(k in lower for k in ("middle", "3 năm", "4 năm")):
        return ExperienceLevel.MIDDLE
    if any(k in lower for k in ("intern", "thực tập")):
        return ExperienceLevel.INTERN
    if any(k in lower for k in ("fresher", "mới tốt nghiệp", "chưa có kinh nghiệm")):
        return ExperienceLevel.FRESHER
    return ExperienceLevel.JUNIOR


def extract_text_from_bytes(content: bytes, content_type: str) -> tuple[str, list[str]]:
    warnings: list[str] = []
    if content_type == "text/plain":
        return content.decode("utf-8", errors="ignore"), warnings
    if content_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        try:
            import docx  # type: ignore

            doc = docx.Document(io.BytesIO(content))
            return "\n".join(p.text for p in doc.paragraphs if p.text.strip()), warnings
        except Exception as exc:
            warnings.append(f"Không thể đọc DOCX trực tiếp: {exc}")
            return content.decode("utf-8", errors="ignore"), warnings
    if content_type == "application/pdf":
        try:
            import pypdf  # type: ignore

            reader = pypdf.PdfReader(io.BytesIO(content))
            text = "\n".join((page.extract_text() or "") for page in reader.pages)
            if not text.strip():
                warnings.append("PDF không có lớp văn bản (cần OCR).")
            return text, warnings
        except Exception:
            warnings.append("Chưa cài pypdf/OCR; chuyển sang trích xuất văn bản thô dự phòng.")
            return content.decode("utf-8", errors="ignore"), warnings
    warnings.append("Định dạng ảnh cần OCR để trích xuất toàn bộ nội dung.")
    return "", warnings


class JDIntelligenceEngine:
    def analyze(self, *, jd_text: str, title_hint: str = "", request_id: str = "") -> ParsedJD:
        req_id = request_id or str(uuid.uuid4())[:12]
        inj = detect_prompt_injection(jd_text)
        if inj.flagged:
            telemetry.record_security_event(
                request_id=req_id,
                severity="high",
                event_type="jd_prompt_injection",
                detail=f"Phát hiện chỉ dẫn đáng ngờ trong JD: {inj.matched_rules}",
            )
        clean_text = inj.sanitized_text.strip()
        lines = [ln.strip(" -•*\t") for ln in clean_text.splitlines() if ln.strip()]
        title = title_hint.strip() or (lines[0][:120] if lines else "Vị trí chưa đặt tên")
        skills = extract_normalized_skills(clean_text)

        req_skills: list[str] = []
        pref_skills: list[str] = []
        in_pref = False
        for ln in lines:
            low = ln.lower()
            if any(k in low for k in ("ưu tiên", "preferred", "nice to have", "điểm cộng")):
                in_pref = True
            ln_skills = extract_normalized_skills(ln)
            for sk in ln_skills:
                if in_pref and sk not in req_skills:
                    if sk not in pref_skills:
                        pref_skills.append(sk)
                elif sk not in req_skills:
                    req_skills.append(sk)
        if not req_skills:
            req_skills = skills

        missing_sections: list[str] = []
        low_all = clean_text.lower()
        if not any(k in low_all for k in ("trách nhiệm", "mô tả", "responsibilit", "nhiệm vụ")):
            missing_sections.append("Mô tả trách nhiệm công việc cụ thể")
        if not any(k in low_all for k in ("yêu cầu", "kỹ năng", "requirement", "skills")):
            missing_sections.append("Tiêu chí kỹ năng bắt buộc")
        if not any(k in low_all for k in ("kinh nghiệm", "năm", "experience", "level", "cấp độ")):
            missing_sections.append("Cấp độ hoặc số năm kinh nghiệm kỳ vọng")

        responsibilities = [
            ln for ln in lines[1:8] if len(ln) >= 15
        ][:5]

        return ParsedJD(
            title=title,
            industry=detect_industry(clean_text),
            level=detect_experience_level(clean_text),
            responsibilities=responsibilities,
            required_skills=req_skills,
            preferred_skills=pref_skills,
            certifications=[s for s in skills if s in ("IELTS", "AWS")],
            tools=[s for s in skills if s in ("Excel", "MISA", "Figma", "Power BI", "Docker", "CRM")],
            missing_jd_sections=missing_sections,
        )


class CVIntelligenceEngine:
    def parse_text(self, *, cv_text: str, document_id: str = "", request_id: str = "") -> ParsedCV:
        req_id = request_id or str(uuid.uuid4())[:12]
        inj = detect_prompt_injection(cv_text)
        if inj.flagged:
            telemetry.record_security_event(
                request_id=req_id,
                severity="high",
                event_type="cv_prompt_injection",
                detail=f"Phát hiện chỉ dẫn đáng ngờ trong CV: {inj.matched_rules}",
            )
        redacted, pii_types = redact_pii(inj.sanitized_text)
        lines = [ln.strip() for ln in redacted.splitlines() if ln.strip()]
        education = [ln for ln in lines if re.search(r"(đại học|cao đẳng|university|bachelor|cử nhân|kỹ sư|gpa)", ln, re.I)][:5]
        experiences = [
            {"summary": ln}
            for ln in lines
            if re.search(r"(20\d{2}|kinh nghiệm|công ty|company|nhân viên|developer|chuyên viên|manager)", ln, re.I)
        ][:8]
        projects = [ln for ln in lines if re.search(r"(dự án|project|hệ thống|xây dựng|triển khai)", ln, re.I)][:6]
        certifications = [ln for ln in lines if re.search(r"(chứng chỉ|certificate|ielts|toeic|aws|cpa)", ln, re.I)][:5]
        languages = [s for s in ("Tiếng Việt", "Tiếng Anh", "Tiếng Nhật", "Tiếng Trung") if s.lower() in redacted.lower()]
        if not languages:
            languages = ["Tiếng Việt" if detect_language(redacted) != "en" else "English"]

        warnings: list[str] = []
        if len(redacted.strip()) < 80:
            warnings.append("Nội dung CV quá ngắn; cần bổ sung kinh nghiệm hoặc dự án để đánh giá chính xác hơn.")
        if pii_types:
            warnings.append(f"Đã ẩn tự động dữ liệu cá nhân nhạy cảm ({', '.join(pii_types)}) trước khi phân tích AI.")

        return ParsedCV(
            document_id=document_id or f"cv_{uuid.uuid4().hex[:8]}",
            language=detect_language(redacted),
            raw_char_count=len(redacted),
            education=education,
            experiences=experiences,
            skills=extract_normalized_skills(redacted),
            certifications=certifications,
            projects=projects,
            languages=languages,
            warnings=warnings,
            pii_redacted=True,
        )

    def analyze_cv_against_jd(
        self,
        *,
        cv_text: str,
        jd_text: str,
        user_id: str,
        request_id: str = "",
    ) -> CVAnalysisResult:
        req_id = request_id or str(uuid.uuid4())[:12]
        t0 = time.perf_counter()
        active_model = model_registry.get_overview()["active_deployment"]
        model_ver = f"{active_model['model_id']}@{active_model['version']}"

        # Strip non-job protected attributes (age, gender, marital status, religion) BEFORE caching & scoring
        scoring_cv = strip_protected_attributes_for_scoring(cv_text)
        prompt_ver, messages = prompt_registry.build_messages(
            task_type=TaskType.CV_ANALYSIS,
            untrusted_inputs={"cv": scoring_cv, "jd": jd_text},
        )

        cache_key = build_cache_key(
            namespace="cv_analysis",
            user_id=str(user_id),
            task_type=TaskType.CV_ANALYSIS.value,
            input_payload={"cv": scoring_cv, "jd": jd_text},
            model_version=model_ver,
            prompt_version=prompt_ver,
        )

        def _compute() -> dict[str, Any]:
            parsed_cv = self.parse_text(cv_text=scoring_cv, request_id=req_id)
            parsed_jd = jd_engine.analyze(jd_text=jd_text, request_id=req_id)
            infer = inference_gateway.generate(task_type=TaskType.CV_ANALYSIS, messages=messages)

            cv_skills_set = set(parsed_cv.skills)
            jd_req = parsed_jd.required_skills
            matched = [s for s in jd_req if s in cv_skills_set]
            missing = [s for s in jd_req if s not in cv_skills_set]

            # Deterministic evidence-backed skill + experience fit score (0..100)
            skill_ratio = (len(matched) / len(jd_req)) if jd_req else (0.65 if parsed_cv.skills else 0.35)
            exp_bonus = min(20.0, len(parsed_cv.experiences) * 5.0 + len(parsed_cv.projects) * 3.0)
            role_fit = round(min(100.0, max(15.0, skill_ratio * 80.0 + exp_bonus)), 1)

            evidence: list[EvidenceItem] = []
            for sk in matched[:6]:
                evidence.append(
                    EvidenceItem(
                        source="cv",
                        quote=f"CV có đề cập kỹ năng '{sk}' khớp với yêu cầu vị trí '{parsed_jd.title}'.",
                        verification_status="claimed",
                    )
                )
            for exp in parsed_cv.experiences[:3]:
                evidence.append(
                    EvidenceItem(
                        source="cv",
                        quote=exp["summary"][:180],
                        verification_status="evidenced" if re.search(r"\d+%|\d+\s*(năm|tháng|triệu|người|dự án)", exp["summary"], re.I) else "claimed",
                    )
                )
            for miss in missing[:4]:
                evidence.append(
                    EvidenceItem(
                        source="jd",
                        quote=f"JD yêu cầu '{miss}' nhưng chưa thấy bằng chứng rõ ràng trong CV.",
                        verification_status="missing",
                    )
                )

            unverified = [
                f"Kỹ năng '{sk}' mới được liệt kê trong CV, cần kiểm chứng qua câu hỏi tình huống trong buổi phỏng vấn."
                for sk in matched[:4]
            ]
            uncertainty: list[str] = []
            if parsed_jd.missing_jd_sections:
                uncertainty.append(f"JD còn thiếu thông tin: {', '.join(parsed_jd.missing_jd_sections)}.")
            if parsed_cv.raw_char_count < 150:
                uncertainty.append("CV cung cấp ít chi tiết định lượng; độ tin cậy đánh giá ở mức tham khảo.")

            recs = []
            if missing:
                recs.append(f"Chuẩn bị ví dụ thực tế hoặc kế hoạch bổ sung cho các kỹ năng còn thiếu: {', '.join(missing[:4])}.")
            if not any(e.verification_status == "evidenced" for e in evidence):
                recs.append("Bổ sung con số đo lường cụ thể (doanh số, hiệu năng, quy mô dự án) cho từng mốc kinh nghiệm.")
            recs.append(f"Luyện tập trả lời theo cấu trúc STAR cho vị trí {parsed_jd.title} (cấp độ {parsed_jd.level.value}).")

            result = CVAnalysisResult(
                role_fit_score=role_fit,
                matched_skills=matched,
                missing_skills=missing,
                unverified_claims=unverified,
                strengths=[
                    f"Đáp ứng {len(matched)}/{len(jd_req) or 1} kỹ năng trọng tâm của vị trí {parsed_jd.title}.",
                    *(["Có mô tả dự án / kinh nghiệm thực tế liên quan."] if parsed_cv.experiences or parsed_cv.projects else []),
                ],
                weaknesses=(
                    [f"Chưa thể hiện rõ trong CV: {', '.join(missing[:5])}."] if missing else ["Cần bổ sung bằng chứng đo lường cho các kỹ năng đã nêu."]
                ),
                evidence=evidence,
                uncertainty_indicators=uncertainty,
                actionable_recommendations=recs,
                provider_meta={
                    "provider": infer["provider"],
                    "model_id": infer["model_id"],
                    "is_mock": infer["is_mock"],
                    "prompt_version": prompt_ver,
                },
            )
            return {
                "result": result.model_dump(),
                "input_tokens": infer["input_tokens"],
                "output_tokens": infer["output_tokens"],
                "inference_ms": infer["latency_ms"],
                "provider": infer["provider"],
                "is_mock": infer["is_mock"],
            }

        cache_hit, cached = cache_manager.get_or_compute(
            key=cache_key,
            namespace="cv_analysis",
            ttl_seconds=900,
            compute_fn=_compute,
        )
        total_ms = round((time.perf_counter() - t0) * 1000, 2)
        telemetry.record_ai_request(
            request_id=req_id,
            task_type=TaskType.CV_ANALYSIS.value,
            endpoint="/v1/cv/analyze",
            model_version=model_ver,
            prompt_version=prompt_ver,
            rubric_version=None,
            provider=cached["provider"],
            is_mock=cached["is_mock"],
            input_tokens=0 if cache_hit else cached["input_tokens"],
            output_tokens=0 if cache_hit else cached["output_tokens"],
            cache_hit=cache_hit,
            queue_ms=0.0,
            inference_ms=0.0 if cache_hit else cached["inference_ms"],
            total_ms=total_ms,
            status="ok",
            user_id=str(user_id),
        )
        return CVAnalysisResult(**cached["result"])


jd_engine = JDIntelligenceEngine()
cv_engine = CVIntelligenceEngine()
