import { AlertTriangle, ArrowLeft, Check, Info, RotateCcw, ShieldAlert, Sparkles, X } from "lucide-react";
import "./FeedbackBanner.css";

const TONE_MAP = {
  success: {
    tone: "success",
    pill: "Hoàn tất",
  },
  error: {
    tone: "danger",
    pill: "Không thành công",
  },
  danger: {
    tone: "danger",
    pill: "Không thành công",
  },
  warning: {
    tone: "warning",
    pill: "Cần lưu ý",
  },
  info: {
    tone: "info",
    pill: "Thông báo",
  },
};

export function FeedbackBanner({
  tone = "error",
  title,
  message,
  children,
  actionLabel,
  onAction,
  onDismiss,
  compact = false,
  className = "",
}) {
  const meta = TONE_MAP[String(tone || "error").toLowerCase()] || TONE_MAP.error;
  const content = message || children;
  if (!title && !content) return null;

  return (
    <div
      className={`fb-banner fb-tone-${meta.tone} ${compact ? "fb-compact" : ""} ${className}`.trim()}
      role={meta.tone === "danger" ? "alert" : "status"}
    >
      <div className="fb-accent-rail" aria-hidden="true" />
      <div className="fb-icon-shell" aria-hidden="true">
        {meta.tone === "success" ? (
          <Check className="h-4 w-4 stroke-[2.8]" />
        ) : meta.tone === "danger" ? (
          <ShieldAlert className="h-4 w-4 stroke-[2.3]" />
        ) : meta.tone === "warning" ? (
          <AlertTriangle className="h-4 w-4 stroke-[2.3]" />
        ) : (
          <Info className="h-4 w-4 stroke-[2.3]" />
        )}
      </div>

      <div className="fb-copy">
        {title ? <strong className="fb-title">{title}</strong> : null}
        {content ? <div className="fb-message">{content}</div> : null}
      </div>

      {actionLabel && typeof onAction === "function" ? (
        <button type="button" className="fb-action-btn" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}

      {typeof onDismiss === "function" ? (
        <button type="button" className="fb-close-btn" onClick={onDismiss} aria-label="Đóng">
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}

export function StateNoticeCard({
  tone = "error",
  title,
  message,
  onRetry,
  retryLabel = "Thử lại",
  onBack,
  backLabel = "Quay lại",
  primaryLabel,
  onPrimary,
  className = "",
}) {
  const meta = TONE_MAP[String(tone || "error").toLowerCase()] || TONE_MAP.error;
  const isSuccess = meta.tone === "success";

  return (
    <section
      className={`state-notice-card state-tone-${meta.tone} ${className}`.trim()}
      role={meta.tone === "danger" ? "alert" : "status"}
    >
      <div className="state-notice-glow" aria-hidden="true" />
      <div className="state-notice-crest" aria-hidden="true">
        <span className="state-notice-halo" />
        {isSuccess ? (
          <Check className="h-7 w-7 stroke-[2.8]" />
        ) : meta.tone === "warning" ? (
          <AlertTriangle className="h-7 w-7 stroke-[2.2]" />
        ) : (
          <ShieldAlert className="h-7 w-7 stroke-[2.2]" />
        )}
      </div>

      <span className="state-notice-pill">
        {isSuccess ? <Sparkles className="h-3.5 w-3.5" /> : null}
        {meta.pill}
      </span>

      <h3 className="state-notice-title">
        {title || (isSuccess ? "Đã hoàn tất" : "Không thể tải dữ liệu")}
      </h3>

      {message ? <p className="state-notice-message">{message}</p> : null}

      {(onRetry || onPrimary) ? (
        <div className="state-notice-actions">
          {typeof onRetry === "function" ? (
            <button type="button" className="state-btn-primary" onClick={onRetry}>
              <RotateCcw className="h-4 w-4" /> {retryLabel}
            </button>
          ) : null}
          {primaryLabel && typeof onPrimary === "function" ? (
            <button type="button" className="state-btn-primary" onClick={onPrimary}>
              {primaryLabel}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
