import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, UsersRound } from "lucide-react";
import { MainLayout } from "../components/layout";
import { EmptyState, SearchBar, Skeleton, StatusBadge } from "../components/ui";
import { fetchHrInterviewSessions } from "../api";
import {
  deriveHrReviewStatus,
  extractSessionJobTitle,
  extractSessionScore,
  getHrReviewStatusMeta,
} from "../utils/interviewStatus";

const PIPELINE_COLUMNS = [
  { id: "reviewing", title: "Đang xử lý / Chờ nộp", tone: "info" },
  { id: "ai_evaluated", title: "Đã có nhận xét AI", tone: "success" },
  { id: "pending", title: "Chờ HR xem xét", tone: "warning" },
  { id: "eval_error", title: "Lỗi chấm điểm AI (Kỹ thuật)", tone: "danger" },
];

export default function HrPipelinePage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetchHrInterviewSessions()
      .then((res) => {
        if (!mounted) return;
        setSessions(res?.items || (Array.isArray(res) ? res : []));
      })
      .catch(() => {
        if (mounted) setSessions([]);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((s) => {
      const hay = `${s.candidate_name || ""} ${s.candidate_email || ""} ${extractSessionJobTitle(s)}`.toLowerCase();
      return hay.includes(q);
    });
  }, [sessions, query]);

  const grouped = useMemo(() => {
    const map = { reviewing: [], ai_evaluated: [], pending: [], eval_error: [] };
    filtered.forEach((s) => {
      const stage = deriveHrReviewStatus(s);
      (map[stage] || map.reviewing).push(s);
    });
    return map;
  }, [filtered]);

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Theo dõi tiến độ hồ sơ phỏng vấn theo từng trạng thái. Trạng thái kỹ thuật AI tách biệt hoàn toàn với quyết định tuyển dụng của HR.
          </p>
          <SearchBar
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Lọc theo tên ứng viên hoặc vị trí..."
            className="w-full sm:w-72"
          />
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
                <Skeleton className="h-4 w-32 rounded" />
                <Skeleton className="h-20 w-full rounded" />
              </div>
            ))}
          </div>
        ) : !filtered.length ? (
          <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-10">
            <EmptyState
              icon={UsersRound}
              title="Chưa có hồ sơ phỏng vấn trong quy trình"
              description="Khi ứng viên tham gia phỏng vấn chính thức cho các vị trí đang tuyển, hồ sơ sẽ tự động hiển thị tại đây."
            />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {PIPELINE_COLUMNS.map((col) => {
              const items = grouped[col.id] || [];
              const meta = getHrReviewStatusMeta(col.id);
              return (
                <section
                  key={col.id}
                  className="flex flex-col rounded-[14px] border border-[var(--border)] bg-[var(--surface)]"
                >
                  <header className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3">
                    <h2 className="text-sm font-bold text-[var(--text-primary)]">{col.title}</h2>
                    <StatusBadge tone={meta.tone}>{items.length}</StatusBadge>
                  </header>

                  <div className="flex-1 p-3 space-y-2.5">
                    {items.length ? (
                      items.map((s) => {
                        const score = extractSessionScore(s);
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => navigate(`/dashboard/candidates/${s.id}`)}
                            className="w-full rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5 text-left transition hover:border-[var(--primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <strong className="truncate text-sm font-bold text-[var(--text-primary)]">
                                {s.candidate_name || s.candidate_user?.name || `Ứng viên #${s.id}`}
                              </strong>
                              <ArrowUpRight size={14} className="shrink-0 text-[var(--text-muted)]" />
                            </div>
                            <p className="mt-1 truncate text-xs text-[var(--text-secondary)]">
                              {extractSessionJobTitle(s)}
                            </p>
                            <div className="mt-2.5 flex items-center justify-between text-xs text-[var(--text-muted)]">
                              <span>Phiên #{s.id}</span>
                              <span className="font-semibold text-[var(--primary)] tabular-nums">
                                {score !== null ? `AI: ${score}/100` : "Chưa có điểm"}
                              </span>
                            </div>
                          </button>
                        );
                      })
                    ) : (
                      <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                        Không có hồ sơ ở giai đoạn này
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
