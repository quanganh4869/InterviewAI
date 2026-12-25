import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  DataTable,
  DataTableState,
  DataToolbar,
  EmptyState,
  Pagination,
  Pill,
  SearchBar,
  SectionCard,
} from "../../../components/ui";
import { GitCompare, Plus } from "lucide-react";
import { useUser } from "../../UserContext";

const PAGE_SIZE = 6;

const SORT_OPTIONS = [
  { value: "newest", label: "Mới nhất" },
  { value: "oldest", label: "Cũ nhất" },
  { value: "score_desc", label: "Điểm cao trước" },
  { value: "score_asc", label: "Điểm thấp trước" },
  { value: "status", label: "Trạng thái A-Z" },
];

const HISTORY_COLUMNS = [
  { key: "select", label: "" },
  { key: "session", label: "Mã & thời gian" },
  { key: "role", label: "Vị trí" },
  { key: "score", label: "Điểm" },
  { key: "result", label: "Đánh giá" },
  { key: "action", label: "Thao tác", className: "text-right" },
];

function displayStatus(status) {
  const labels = {
    created: "Đã tạo",
    questions_generated: "Sẵn sàng phỏng vấn",
    in_progress: "Đang phỏng vấn",
    submitted: "Đã nộp",
    transcribing: "Đang chuyển giọng nói",
    evaluating: "Đang đánh giá",
    completed: "Hoàn tất",
    failed: "Thất bại",
  };
  return labels[status] || status || "Chưa rõ";
}

function toTimestamp(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.getTime() : 0;
}

function mapSession(session) {
  const type = session.session_type || "official";
  return {
    id: `INT-${session.id}`,
    date: session.created_at ? new Date(session.created_at).toLocaleString("vi-VN") : "Chưa có",
    role:
      session.job_posting?.title ||
      session.practice_config?.target_role ||
      (type === "practice" ? "Luyện tập" : "Phiên phỏng vấn"),
    type,
    score: Math.round(session.evaluation?.overall_score || 0),
    status: session.evaluation?.evaluation?.hiring_recommendation || displayStatus(session.status),
    createdAtTs: toTimestamp(session.created_at),
    raw: session,
  };
}

function compareRows(sortBy) {
  return (a, b) => {
    if (sortBy === "oldest") return a.createdAtTs - b.createdAtTs;
    if (sortBy === "score_desc") return b.score - a.score || b.createdAtTs - a.createdAtTs;
    if (sortBy === "score_asc") return a.score - b.score || b.createdAtTs - a.createdAtTs;
    if (sortBy === "status")
      return String(a.status || "").localeCompare(String(b.status || ""), "vi") || b.createdAtTs - a.createdAtTs;
    return b.createdAtTs - a.createdAtTs;
  };
}

function HistorySection({
  title,
  rows,
  emptyTitle,
  selectedSessionIds,
  onToggleSelect,
}) {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const from = rows.length ? (safePage - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(safePage * PAGE_SIZE, rows.length);

  React.useEffect(() => {
    setPage(1);
  }, [rows.length]);

  return (
    <SectionCard title={title} action={<Pill tone="default">{rows.length} phiên</Pill>}>
      <DataTable columns={HISTORY_COLUMNS}>
        {pageRows.length ? (
          pageRows.map((row) => (
            <tr key={row.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selectedSessionIds.includes(row.raw.id)}
                  onChange={() => onToggleSelect(row.raw.id)}
                  disabled={row.raw.status !== "completed"}
                  className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Chọn phiên so sánh"
                />
              </td>
              <td>
                <div className="font-semibold text-[var(--color-text)]">{row.id}</div>
                <div className="text-xs text-[var(--color-text-muted)]">{row.date}</div>
              </td>
              <td className="font-semibold text-[var(--color-text)]">{row.role}</td>
              <td className="font-bold text-[var(--color-primary)]">{row.score}/100</td>
              <td className="text-[var(--color-text-muted)]">{row.status}</td>
              <td className="text-right">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      row.type === "practice"
                        ? `/luyen-tap/${row.raw.id}/chi-tiet`
                        : `/phong-van/${row.raw.id}/chi-tiet`,
                    )
                  }
                  className="font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Chi tiết
                </button>
              </td>
            </tr>
          ))
        ) : (
          <DataTableState colSpan={HISTORY_COLUMNS.length} className="p-4">
            <EmptyState title={emptyTitle} />
          </DataTableState>
        )}
      </DataTable>

      {rows.length ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
          <p className="text-xs font-medium text-[var(--color-text-muted)]">
            {from}–{to} / {rows.length}
          </p>
          <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        </div>
      ) : null}
    </SectionCard>
  );
}

export function InterviewHistoryScreen({ realSessions = [] }) {
  const navigate = useNavigate();
  const { user } = useUser();
  const normalizedRole = String(user?.role || "").toLowerCase();
  const isRecruiter = normalizedRole.includes("hr") || normalizedRole.includes("recruiter");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedSessionIds, setSelectedSessionIds] = useState([]);

  const toggleSelectSession = (id) => {
    setSelectedSessionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const rows = useMemo(() => realSessions.map(mapSession), [realSessions]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedRows = q
      ? rows.filter((row) => `${row.id} ${row.role} ${row.status}`.toLowerCase().includes(q))
      : rows;
    return [...matchedRows].sort(compareRows(sortBy));
  }, [query, rows, sortBy]);

  const officialRows = filteredRows.filter((row) => row.type !== "practice");
  const practiceRows = filteredRows.filter((row) => row.type === "practice");

  return (
    <div className="space-y-6">
      <DataToolbar>
        <SearchBar
          value={query}
          placeholder="Tìm vị trí, mã phiên hoặc trạng thái..."
          className="md:max-w-md"
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Sắp xếp"
            className="ds-input w-auto px-3 py-2 text-sm font-semibold"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {!isRecruiter ? (
            <Button variant="primary" onClick={() => navigate("/viec-lam")}>
              <Plus size={15} /> Luyện tập mới
            </Button>
          ) : null}
        </div>
      </DataToolbar>

      <HistorySection
        title="Phỏng vấn chính thức"
        rows={officialRows}
        emptyTitle="Chưa có phiên phỏng vấn chính thức"
        selectedSessionIds={selectedSessionIds}
        onToggleSelect={toggleSelectSession}
      />

      {!isRecruiter ? (
        <HistorySection
          title="Phiên luyện tập"
          rows={practiceRows}
          emptyTitle="Chưa có phiên luyện tập"
          selectedSessionIds={selectedSessionIds}
          onToggleSelect={toggleSelectSession}
        />
      ) : null}

      {selectedSessionIds.length >= 2 && (
        <div className="floating-compare-bar">
          <span className="text-sm font-semibold">Đã chọn {selectedSessionIds.length} phiên</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setSelectedSessionIds([])}>
              Bỏ chọn
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(`/phong-van/so-sanh?sessionIds=${selectedSessionIds.join(",")}`)}
            >
              <GitCompare size={14} /> Đối chiếu
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
