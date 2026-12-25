export function SectionCard({ title, subtitle, icon, children, action, className = "" }) {
  return (
    <article className={`section-card ${className}`.trim()}>
      {(title || subtitle || action || icon) ? (
        <header className="section-card-head">
          <div className="min-w-0">
            {title || icon ? (
              <div className="flex items-center gap-2.5">
                {icon ? <span className="shrink-0">{icon}</span> : null}
                {title ? <h3>{title}</h3> : null}
              </div>
            ) : null}
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </header>
      ) : null}
      <div className="min-w-0">{children}</div>
    </article>
  );
}
