import { X } from "lucide-react";
import { Button } from "../../components/ui";

export function DocumentEditModal({
  editDocument,
  savingDocument,
  onChange,
  onClose,
  onSave,
}) {
  if (!editDocument) return null;

  const isCv = editDocument.documentType === "cv";
  const setField = (field, value) => onChange((prev) => ({ ...prev, [field]: value }));

  return (
    <div
      className="fixed inset-0 z-[135] grid place-items-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={() => (!savingDocument ? onClose() : null)}
    >
      <section
        className="w-full max-w-xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <h3 className="text-base font-bold text-[var(--color-text)]">
            {isCv ? "Chỉnh sửa CV" : "Chỉnh sửa JD"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={savingDocument}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 grid gap-4">
          <label className="grid gap-1.5">
            <span className="text-xs font-semibold text-[var(--color-text-muted)]">Tên tệp</span>
            <input
              value={editDocument.fileName || ""}
              onChange={(event) => setField("fileName", event.target.value)}
              className="ds-input px-3 py-2 text-sm"
            />
          </label>

          {isCv ? (
            <label className="grid gap-1.5">
              <span className="text-xs font-semibold text-[var(--color-text-muted)]">Vị trí mục tiêu</span>
              <input
                value={editDocument.targetRole || ""}
                onChange={(event) => setField("targetRole", event.target.value)}
                className="ds-input px-3 py-2 text-sm"
              />
            </label>
          ) : (
            <>
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">Tên vị trí</span>
                <input
                  value={editDocument.title || ""}
                  onChange={(event) => setField("title", event.target.value)}
                  className="ds-input px-3 py-2 text-sm"
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">Công ty</span>
                <input
                  value={editDocument.company || ""}
                  onChange={(event) => setField("company", event.target.value)}
                  className="ds-input px-3 py-2 text-sm"
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">Nội dung tóm tắt</span>
                <textarea
                  rows={4}
                  value={editDocument.summary || ""}
                  onChange={(event) => setField("summary", event.target.value)}
                  className="ds-input px-3 py-2 text-sm"
                />
              </label>
            </>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2.5 border-t border-[var(--color-border)] pt-4">
          <Button variant="outline" onClick={onClose} disabled={savingDocument}>
            Hủy
          </Button>
          <Button variant="primary" onClick={onSave} isLoading={savingDocument}>
            Lưu thay đổi
          </Button>
        </div>
      </section>
    </div>
  );
}
