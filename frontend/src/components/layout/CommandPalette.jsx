import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { useUser } from "../../features/UserContext";
import { searchNavigationForRole } from "../../config/navigationRegistry";

export function CommandPalette() {
  const { user } = useUser();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const results = useMemo(
    () => searchNavigationForRole(user?.role, query),
    [user?.role, query]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
        setQuery("");
        setSelectedIndex(0);
      } else if (open && e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = (item) => {
    setOpen(false);
    setQuery("");
    navigate(item.path);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setQuery("");
        }}
        className="hidden md:inline-flex items-center gap-2 h-9 rounded-[9px] border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-muted)] transition hover:border-[var(--primary)] hover:text-[var(--text-primary)] cursor-pointer"
        aria-label="Tìm kiếm nhanh danh mục (Ctrl+K)"
        title="Tìm kiếm nhanh (Ctrl+K)"
      >
        <Search size={14} />
        <span>Tìm nhanh...</span>
        <kbd className="rounded border border-[var(--border)] bg-[var(--surface-secondary)] px-1.5 py-0.5 font-mono text-[10px]">
          Ctrl K
        </kbd>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[240] grid place-items-start justify-items-center bg-slate-950/50 p-4 pt-[12vh] backdrop-blur-xs"
      onClick={() => setOpen(false)}
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Tìm kiếm nhanh danh mục"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--border)] px-4 py-3">
          <Search size={16} className="shrink-0 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSelectedIndex((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSelectedIndex((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter" && results[selectedIndex]) {
                e.preventDefault();
                handleSelect(results[selectedIndex]);
              }
            }}
            placeholder="Nhập tên trang hoặc chức năng cần mở..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
            autoFocus
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Đóng tìm kiếm nhanh"
            className="grid h-7 w-7 cursor-pointer place-items-center rounded-md text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
          >
            <X size={15} />
          </button>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2">
          {results.length ? (
            results.map((item, idx) => {
              const Icon = item.icon;
              const selected = idx === selectedIndex;
              return (
                <button
                  key={item.path}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => handleSelect(item)}
                  className={`flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm transition cursor-pointer ${
                    selected
                      ? "bg-[var(--primary-soft)] text-[var(--primary)] font-semibold"
                      : "text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon size={16} className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="shrink-0 text-xs text-[var(--text-muted)]">
                    {item.groupTitle}
                  </span>
                </button>
              );
            })
          ) : (
            <div className="py-8 text-center text-sm text-[var(--text-muted)]">
              Không tìm thấy danh mục phù hợp trong quyền truy cập của bạn.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default CommandPalette;
