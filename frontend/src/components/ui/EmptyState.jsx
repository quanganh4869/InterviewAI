export function EmptyState({ title = "Không có dữ liệu", description, icon: Icon, className = "" }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-[20px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)] px-5 py-10 text-center text-[var(--color-text-muted)] ${className}`.trim()}
    >
      <img
        src="/illustrations/empty-library-3d.jpg"
        alt=""
        className="mb-3 h-20 w-20 rounded-2xl border border-[var(--color-border)] object-cover shadow-xs"
      />
      <p className="text-sm font-bold text-[var(--color-text)]">{title}</p>
      {description ? <p className="mt-1 max-w-md text-sm">{description}</p> : null}
    </div>
  );
}
