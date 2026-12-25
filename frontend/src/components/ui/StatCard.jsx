import React from "react";

export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  className = "",
}) {
  return (
    <article className={`section-card relative overflow-hidden flex flex-col justify-between gap-3 !p-5 min-h-[124px] ${className}`.trim()}>
      <span className="absolute inset-y-0 left-0 w-1 bg-[var(--color-primary)]" aria-hidden="true" />
      <div className="flex items-center justify-between gap-3 pl-1">
        <p className="text-xs font-semibold text-[var(--color-text-muted)]">
          {title}
        </p>
        {Icon ? (
          <div
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
            style={{
              background: "var(--color-primary-soft)",
              color: "var(--color-primary)",
            }}
          >
            <Icon size={18} strokeWidth={2} />
          </div>
        ) : null}
      </div>

      <div className="flex items-baseline gap-2 pl-1">
        <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--color-text)] tabular-nums">
          {value ?? 0}
        </span>
        {trend ? (
          <span
            className={`text-xs font-semibold ${
              trend.isPositive
                ? "text-[var(--color-success)]"
                : trend.isPositive === false
                  ? "text-[var(--color-danger)]"
                  : "text-[var(--color-text-muted)]"
            }`}
          >
            {trend.text}
          </span>
        ) : null}
      </div>
    </article>
  );
}

export default StatCard;
