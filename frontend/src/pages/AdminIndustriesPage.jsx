import React, { useEffect, useMemo, useState } from "react";
import { MainLayout } from "../components/layout";
import { SearchBar, StatusBadge } from "../components/ui";
import { INDUSTRIES, searchIndustriesAndRoles } from "../data/industryTaxonomy";
import { authedFetch } from "../api/authClient";

const DISABLED_INDUSTRIES_KEY = "aiia-admin-disabled-industries-v1";

function loadDisabledIds() {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(DISABLED_INDUSTRIES_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function AdminIndustriesPage() {
  const [query, setQuery] = useState("");
  const [disabledIds, setDisabledIds] = useState(loadDisabledIds);
  const [selectedId, setSelectedId] = useState(INDUSTRIES[0].id);

  useEffect(() => {
    let mounted = true;
    authedFetch("/v1_0/industries")
      .then((res) => {
        if (!mounted || !Array.isArray(res?.disabled_ids)) return;
        setDisabledIds(res.disabled_ids);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => searchIndustriesAndRoles(query), [query]);
  const selected = useMemo(
    () => INDUSTRIES.find((i) => i.id === selectedId) || filtered[0] || INDUSTRIES[0],
    [selectedId, filtered]
  );

  const toggleStatus = async (id) => {
    const willEnable = disabledIds.includes(id);
    setDisabledIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(DISABLED_INDUSTRIES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    try {
      const res = await authedFetch(`/v1_0/industries/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ enabled: willEnable }),
      });
      if (Array.isArray(res?.disabled_ids)) {
        setDisabledIds(res.disabled_ids);
      }
    } catch {
      // keep local cache if backend is offline
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Quản lý danh mục 34 nhóm ngành, vị trí công việc và bộ tiêu chí năng lực dùng cho AI Personalization Engine.
          </p>
          <SearchBar
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm ngành nghề, vị trí hoặc kỹ năng..."
            className="w-full sm:w-80"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)] lg:col-span-7">
            <table className="ds-table w-full text-left">
              <thead>
                <tr>
                  <th>Nhóm ngành</th>
                  <th>Số vị trí</th>
                  <th>Trạng thái</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((ind) => {
                  const isDisabled = disabledIds.includes(ind.id);
                  const isSelected = selected?.id === ind.id;
                  return (
                    <tr
                      key={ind.id}
                      onClick={() => setSelectedId(ind.id)}
                      className={`cursor-pointer ${isSelected ? "bg-[var(--primary-soft)]" : ""}`}
                    >
                      <td>
                        <div className="font-semibold text-[var(--text-primary)]">{ind.name}</div>
                        <div className="text-xs text-[var(--text-muted)]">{ind.category}</div>
                      </td>
                      <td className="tabular-nums text-sm text-[var(--text-secondary)]">
                        {ind.roles?.length || 0}
                      </td>
                      <td>
                        <StatusBadge tone={isDisabled ? "neutral" : "success"}>
                          {isDisabled ? "Tạm ẩn" : "Đang hoạt động"}
                        </StatusBadge>
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStatus(ind.id);
                          }}
                          className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                        >
                          {isDisabled ? "Kích hoạt" : "Tạm ẩn"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {selected && (
            <aside className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 lg:col-span-5 h-fit space-y-4">
              <div className="border-b border-[var(--border)] pb-3">
                <p className="text-xs text-[var(--text-muted)]">{selected.category}</p>
                <h2 className="mt-0.5 text-lg font-bold text-[var(--text-primary)]">
                  {selected.name}
                </h2>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Bộ tiêu chí đánh giá (Rubric)
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selected.rubric.map((r) => (
                    <span
                      key={r}
                      className="rounded-md border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Vị trí & Khung năng lực ({selected.roles?.length || 0})
                </h3>
                <div className="mt-2 ds-list-divider">
                  {(selected.roles || []).map((role) => (
                    <div key={role.id} className="py-2.5">
                      <div className="text-sm font-bold text-[var(--text-primary)]">
                        {role.title}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {role.specialization} · {(role.competencies || []).join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
