import { AlertTriangle, CheckCircle2, Trash2, X } from "lucide-react";

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy bỏ",
  isSubmitting = false,
  tone = "danger",
  onCancel,
  onConfirm,
}) {
  if (!open) return null;

  const isDanger = tone === "danger";

  return (
    <div
      className="fixed inset-0 z-[235] grid place-items-center bg-slate-200/70 p-4 backdrop-blur-md [.app-theme-dark_&]:bg-slate-950/75"
      onClick={() => {
        if (!isSubmitting) onCancel?.();
      }}
      role="presentation"
    >
      <section
        className={`relative w-full max-w-md rounded-3xl border bg-[var(--color-surface)] p-6 shadow-xl ${
          isDanger ? "border-rose-500/30" : "border-[var(--color-primary-border)]"
        }`}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="absolute right-4 top-4 grid h-8 w-8 cursor-pointer place-items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] transition hover:text-[var(--color-text)] disabled:opacity-50"
          aria-label="Đóng"
        >
          <X size={15} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-3 grid h-14 w-14 place-items-center rounded-2xl border ${
              isDanger
                ? "border-rose-500/30 bg-rose-500/10 text-rose-600"
                : "border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
            }`}
          >
            {isDanger ? <Trash2 className="h-6 w-6" /> : <CheckCircle2 className="h-6 w-6" />}
          </div>

          <h3 className="text-lg font-extrabold text-[var(--color-text)]">{title}</h3>
          {message ? (
            <div
              className={`mt-3 w-full rounded-2xl border px-4 py-3 text-sm font-medium leading-relaxed ${
                isDanger
                  ? "border-rose-500/20 bg-rose-500/8 text-[var(--color-text)]"
                  : "border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]"
              }`}
            >
              {message}
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            className="flex-1 cursor-pointer rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-2.5 text-sm font-bold text-[var(--color-text)] transition hover:bg-[var(--color-border)]/40 disabled:opacity-50"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`flex-1 cursor-pointer rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60 ${
              isDanger ? "bg-rose-600" : "bg-[var(--color-primary)]"
            }`}
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Đang xử lý..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
