const TONE_CLASS = {
  default: "badge-neutral",
  neutral: "badge-neutral",
  primary: "badge-primary",
  info: "badge-info",
  success: "badge-success",
  good: "badge-success",
  warning: "badge-warning",
  danger: "badge-danger",
};

const STATUS_TONE = {
  active: "success",
  approved: "success",
  passed: "success",
  completed: "success",
  published: "success",
  reviewing: "info",
  interview: "info",
  applied: "info",
  in_progress: "info",
  official: "primary",
  pending: "warning",
  draft: "warning",
  practice: "neutral",
  created: "neutral",
  inactive: "neutral",
  closed: "neutral",
  rejected: "danger",
  error: "danger",
  failed: "danger",
  canceled: "danger",
};

export function Badge({ children, tone = "default", className = "" }) {
  const toneClass = TONE_CLASS[tone] || TONE_CLASS.default;
  return <span className={`badge ${toneClass} ${className}`.trim()}>{children}</span>;
}

export function StatusBadge({ status, children, tone, className = "" }) {
  const normalized = String(status || "").toLowerCase();
  const resolvedTone = tone || STATUS_TONE[normalized] || "neutral";
  const toneClass = `status-badge-${resolvedTone}`;

  return (
    <span className={`status-badge ${toneClass} ${className}`.trim()}>
      {children || status || "N/A"}
    </span>
  );
}
