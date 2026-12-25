import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Check, Info, RotateCcw, ShieldAlert, Sparkles, X } from "lucide-react";
import "./NoticeModal.css";

const AUTO_DISMISS_MS = 4200;

export function NoticeModal({ isOpen, tone = "info", title, message, onRetry, onClose }) {
  const closeButtonRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);

  const toneMeta = useMemo(() => {
    const normalized = String(tone || "info").toLowerCase();
    switch (normalized) {
      case "success":
        return {
          tone: "success",
          isFloating: true,
          badgeLabel: "Hoàn tất",
          actionLabel: "Hoàn tất",
          fallbackTitle: "Thao tác thành công",
          fallbackMessage: "Dữ liệu của bạn đã được cập nhật thành công.",
        };
      case "danger":
      case "error":
        return {
          tone: "danger",
          isFloating: false,
          badgeLabel: "Không thành công",
          actionLabel: "Đã hiểu",
          fallbackTitle: "Không thể thực hiện thao tác",
          fallbackMessage: "Đã xảy ra sự cố trong quá trình xử lý. Vui lòng kiểm tra lại và thử lại.",
        };
      case "warning":
        return {
          tone: "warning",
          isFloating: false,
          badgeLabel: "Cần lưu ý",
          actionLabel: "Kiểm tra lại",
          fallbackTitle: "Vui lòng kiểm tra thông tin",
          fallbackMessage: "Một số điều kiện chưa đáp ứng để tiếp tục thao tác.",
        };
      case "info":
      default:
        return {
          tone: "info",
          isFloating: true,
          badgeLabel: "Thông báo",
          actionLabel: "Đóng",
          fallbackTitle: "Thông báo hệ thống",
          fallbackMessage: "Hệ thống đã ghi nhận yêu cầu của bạn.",
        };
    }
  }, [tone]);

  const resolvedTitle = title || toneMeta.fallbackTitle;
  const resolvedMessage = message || toneMeta.fallbackMessage;

  useEffect(() => {
    if (!isOpen) {
      setIsPaused(false);
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    if (!toneMeta.isFloating) {
      const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus?.(), 20);
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        window.clearTimeout(focusTimer);
      };
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, toneMeta.isFloating]);

  useEffect(() => {
    if (!isOpen || !toneMeta.isFloating || isPaused) return undefined;
    const timer = window.setTimeout(() => {
      onClose?.();
    }, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen, toneMeta.isFloating, isPaused, onClose, title, message]);

  return (
    <AnimatePresence>
      {isOpen && toneMeta.isFloating ? (
        <div className="notice-toast-viewport" role="region" aria-label="Thông báo hoàn tất">
          <motion.section
            key={`${toneMeta.tone}-${resolvedTitle}-${resolvedMessage}`}
            className={`notice-toast-card tone-${toneMeta.tone}`}
            role="status"
            aria-live="polite"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            initial={{ opacity: 0, x: 36, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 28, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 460, damping: 32 }}
          >
            <div className="notice-toast-glow" aria-hidden="true" />
            <div className="notice-toast-body">
              <div className="notice-emblem-wrap">
                {toneMeta.tone === "success" ? (
                  <span className="notice-emblem notice-emblem-success" aria-hidden="true">
                    <span className="notice-emblem-ring" />
                    <Check className="h-5 w-5 stroke-[2.8]" />
                  </span>
                ) : (
                  <span className="notice-emblem notice-emblem-info" aria-hidden="true">
                    <Info className="h-5 w-5" />
                  </span>
                )}
              </div>

              <div className="notice-toast-copy">
                <div className="notice-toast-top">
                  <span className={`notice-pill notice-pill-${toneMeta.tone}`}>
                    {toneMeta.tone === "success" ? <Sparkles className="h-3 w-3" /> : null}
                    {toneMeta.badgeLabel}
                  </span>
                </div>
                <strong className="notice-toast-heading">{resolvedTitle}</strong>
                <p className="notice-toast-message">{resolvedMessage}</p>
              </div>

              <button
                type="button"
                className="notice-icon-dismiss"
                onClick={onClose}
                aria-label="Đóng thông báo"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="notice-toast-progress-track" aria-hidden="true">
              <span
                className={`notice-toast-progress-bar ${isPaused ? "paused" : ""}`}
                style={{ animationDuration: `${AUTO_DISMISS_MS}ms` }}
              />
            </div>
          </motion.section>
        </div>
      ) : null}

      {isOpen && !toneMeta.isFloating ? (
        <motion.div
          className="notice-dialog-backdrop"
          role="presentation"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <motion.section
            key={`${toneMeta.tone}-${resolvedTitle}-${resolvedMessage}`}
            className={`notice-dialog-card tone-${toneMeta.tone}`}
            role="alertdialog"
            aria-modal="true"
            aria-label={resolvedTitle}
            onClick={(event) => event.stopPropagation()}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={
              toneMeta.tone === "danger"
                ? { opacity: 1, y: 0, scale: 1, x: [0, -6, 6, -3, 3, 0] }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            <button
              type="button"
              className="notice-dialog-corner-close"
              onClick={onClose}
              aria-label="Đóng"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="notice-dialog-hero">
              <div className={`notice-dialog-crest tone-${toneMeta.tone}`} aria-hidden="true">
                <span className="notice-dialog-crest-halo" />
                {toneMeta.tone === "danger" ? (
                  <ShieldAlert className="h-7 w-7 stroke-[2.2]" />
                ) : (
                  <AlertTriangle className="h-7 w-7 stroke-[2.2]" />
                )}
              </div>

              <span className={`notice-pill notice-pill-${toneMeta.tone}`}>{toneMeta.badgeLabel}</span>
              <h3 className="notice-dialog-title">{resolvedTitle}</h3>
            </div>

            <div className={`notice-dialog-detail tone-${toneMeta.tone}`}>
              <p>{resolvedMessage}</p>
            </div>

            <footer className="notice-dialog-actions">
              {typeof onRetry === "function" ? (
                <button
                  type="button"
                  className="notice-dialog-secondary"
                  onClick={() => {
                    onClose?.();
                    onRetry();
                  }}
                >
                  <RotateCcw className="h-4 w-4" /> Thử lại
                </button>
              ) : null}
              <button
                ref={closeButtonRef}
                type="button"
                className={`notice-dialog-primary tone-${toneMeta.tone}`}
                onClick={onClose}
              >
                {toneMeta.actionLabel}
              </button>
            </footer>
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
