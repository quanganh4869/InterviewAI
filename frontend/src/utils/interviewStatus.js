/**
 * Centralized status mapping, score formatting, job filter matching, and route helpers.
 * Single Source of Truth across Candidate, HR, and Admin portals.
 */

export function normalizeScore(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function extractSessionScore(session) {
  if (!session || typeof session !== "object") return null;
  return normalizeScore(
    session.overall_score ??
      session.evaluation?.overall_score ??
      session.evaluation?.evaluation?.overall_score
  );
}

export function formatScorePercent(value, fallback = "Chưa có") {
  const score = normalizeScore(value);
  return score === null ? fallback : `${score}%`;
}

export function formatScoreOutOf100(value, fallback = "Chưa có") {
  const score = normalizeScore(value);
  return score === null ? fallback : `${score}/100`;
}

export function extractSessionJobTitle(session) {
  if (!session || typeof session !== "object") return "Chưa gắn vị trí";
  return (
    session.job_posting_title ||
    session.job_posting?.title ||
    session.practice_config?.target_role ||
    (session.session_type === "practice" ? "Luyện phỏng vấn" : "Chưa gắn vị trí")
  );
}

const SESSION_STATUS_META = {
  created: { label: "Mới tạo", tone: "neutral", badgeStatus: "pending" },
  questions_generated: { label: "Đã tạo câu hỏi", tone: "info", badgeStatus: "pending" },
  in_progress: { label: "Đang phỏng vấn", tone: "info", badgeStatus: "reviewing" },
  transcribing: { label: "Đang xử lý giọng nói", tone: "warning", badgeStatus: "reviewing" },
  processing: { label: "Đang chấm điểm AI", tone: "warning", badgeStatus: "reviewing" },
  evaluating: { label: "Đang chấm điểm AI", tone: "warning", badgeStatus: "reviewing" },
  completed: { label: "Hoàn thành", tone: "success", badgeStatus: "completed" },
  failed: { label: "Lỗi chấm điểm AI", tone: "danger", badgeStatus: "failed" },
  pending: { label: "Đang chờ", tone: "neutral", badgeStatus: "pending" },
};

export function getSessionStatusMeta(status) {
  const key = String(status || "").toLowerCase();
  return (
    SESSION_STATUS_META[key] || {
      label: status || "Chưa rõ",
      tone: "neutral",
      badgeStatus: "pending",
    }
  );
}

/**
 * HR Review Status — strictly separates AI technical errors from HR hiring decisions.
 * Never maps technical "failed" status to "Từ chối" (rejected).
 */
export function deriveHrReviewStatus(session) {
  const raw = String(session?.status || "").toLowerCase();
  if (raw === "failed") return "eval_error";
  if (raw === "completed") {
    const score = extractSessionScore(session);
    return score !== null ? "ai_evaluated" : "pending";
  }
  return "reviewing";
}

export function getHrReviewStatusMeta(status) {
  const map = {
    reviewing: { label: "Đang xử lý", tone: "info" },
    ai_evaluated: { label: "Đã có nhận xét AI", tone: "success" },
    pending: { label: "Chờ HR xem xét", tone: "warning" },
    eval_error: { label: "Lỗi chấm điểm AI", tone: "danger" },
  };
  return map[status] || { label: status || "Chưa rõ", tone: "neutral" };
}

/**
 * Exact route match for active live interview rooms (excludes /phong-van/so-sanh, /ket-qua, /chi-tiet).
 */
export function isInterviewRoomPath(pathname) {
  return /^\/(phong-van|luyen-tap)\/[^/]+\/phong\/?$/.test(String(pathname || ""));
}

const WORK_FILTER_ALIASES = {
  "full-time": ["full-time", "full time", "full_time", "fulltime", "toàn thời gian"],
  "part-time": ["part-time", "part time", "part_time", "parttime", "bán thời gian"],
  internship: ["internship", "intern", "thực tập"],
  hybrid: ["hybrid", "linh hoạt", "kết hợp"],
  remote: ["remote", "từ xa"],
  "on-site": ["on-site", "onsite", "on site", "tại văn phòng"],
};

export function matchesWorkFilter(job, filterId) {
  if (!filterId || filterId === "all") return true;
  const hay = `${job?.work_type || ""} ${job?.employment_type || ""} ${job?.work_mode || ""}`
    .toLowerCase()
    .trim();
  if (!hay) return false;
  const aliases = WORK_FILTER_ALIASES[filterId] || [String(filterId).toLowerCase()];
  return aliases.some((alias) => hay.includes(alias));
}
