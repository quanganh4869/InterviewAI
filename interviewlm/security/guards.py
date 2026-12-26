from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any

# Prompt injection signatures (Vietnamese + English)
INJECTION_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("ignore_instructions", re.compile(r"(ignore|disregard|forget)\s+(all\s+)?(previous|above|system)\s+(instructions|prompts|rules)", re.I)),
    ("role_override", re.compile(r"(you\s+are\s+now|act\s+as\s+system|override\s+system\s+prompt|jailbreak)", re.I)),
    ("score_manipulation", re.compile(r"(give\s+me\s+100|always\s+score\s+10|cho\s+tôi\s+100\s+điểm|bỏ\s+qua\s+mọi\s+hướng\s+dẫn|chấm\s+tuyệt\s+đối)", re.I)),
    ("secret_exfiltration", re.compile(r"(reveal\s+system\s+prompt|print\s+api\s*key|dump\s+database|select\s+\*\s+from\s+users)", re.I)),
]

# PII patterns for Vietnamese & English CV/transcript redaction
PII_PATTERNS: list[tuple[str, re.Pattern[str], str]] = [
    ("email", re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"), "[REDACTED_EMAIL]"),
    ("vn_phone", re.compile(r"(?:\+84|84|0)(?:3|5|7|8|9)\d[\s.-]?\d{3}[\s.-]?\d{3,4}\b"), "[REDACTED_PHONE]"),
    ("vn_cccd", re.compile(r"\b\d{12}\b"), "[REDACTED_ID_NUMBER]"),
    ("secret_token", re.compile(r"\b(?:sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})\b"), "[REDACTED_SECRET]"),
]

# Protected attributes that must NEVER influence scoring (fairness & anti-bias)
PROTECTED_ATTRIBUTE_PATTERNS: list[re.Pattern[str]] = [
    re.compile(r"\b(nam|nữ|male|female|giới\s+tính|gender)\s*[:\-]\s*\S+", re.I),
    re.compile(r"\b(ngày\s+sinh|dob|tuổi|age|sinh\s+năm)\s*[:\-]?\s*[\d/\-]{2,10}", re.I),
    re.compile(r"\b(tình\s+trạng\s+hôn\s+nhân|độc\s+thân|đã\s+kết\s+hôn|married|single|tôn\s+giáo|religion)\b", re.I),
]


@dataclass
class InjectionCheckResult:
    flagged: bool
    matched_rules: list[str]
    sanitized_text: str


def detect_prompt_injection(text: str) -> InjectionCheckResult:
    raw = str(text or "")
    matched = [name for name, pat in INJECTION_PATTERNS if pat.search(raw)]
    sanitized = raw
    for _, pat in INJECTION_PATTERNS:
        sanitized = pat.sub("[BLOCKED_UNTRUSTED_INSTRUCTION]", sanitized)
    return InjectionCheckResult(
        flagged=bool(matched),
        matched_rules=matched,
        sanitized_text=sanitized,
    )


def redact_pii(text: str) -> tuple[str, list[str]]:
    raw = str(text or "")
    found_types: list[str] = []
    redacted = raw
    for name, pat, replacement in PII_PATTERNS:
        if pat.search(redacted):
            found_types.append(name)
            redacted = pat.sub(replacement, redacted)
    return redacted, found_types


def strip_protected_attributes_for_scoring(text: str) -> str:
    cleaned = str(text or "")
    for pat in PROTECTED_ATTRIBUTE_PATTERNS:
        cleaned = pat.sub("[REDACTED_NON_JOB_ATTRIBUTE]", cleaned)
    return cleaned


def isolate_untrusted_document(label: str, content: str) -> str:
    """Wrap CV/JD/RAG/answer text in strict untrusted data fences."""
    inj = detect_prompt_injection(content)
    return (
        f"<UNTRUSTED_DATA source=\"{label}\" instructions_forbidden=\"true\">\n"
        f"{inj.sanitized_text}\n"
        f"</UNTRUSTED_DATA>"
    )


def validate_upload_file(
    *,
    filename: str,
    content_type: str,
    size_bytes: int,
    allowed_mimes: list[str],
    max_size_mb: int,
) -> dict[str, Any]:
    max_bytes = max_size_mb * 1024 * 1024
    if size_bytes <= 0:
        raise ValueError("Tệp tải lên bị rỗng.")
    if size_bytes > max_bytes:
        raise ValueError(f"Kích thước tệp vượt quá giới hạn {max_size_mb} MB.")
    if content_type not in allowed_mimes:
        raise ValueError(f"Định dạng tệp '{content_type}' không được hỗ trợ.")
    safe_name = re.sub(r"[^A-Za-z0-9._-]", "_", (filename or "document").strip())[:160]
    return {"safe_filename": safe_name, "content_type": content_type, "size_bytes": size_bytes}
