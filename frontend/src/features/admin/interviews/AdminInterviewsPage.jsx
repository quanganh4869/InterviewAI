import { useEffect, useState, useMemo } from "react";
import { Loader2, Video, Trash2, Mail, ExternalLink, Calendar } from "lucide-react";
import { MainLayout } from "../../../components/layout";
import {
  Button,
  DataTable,
  DataTableState,
  DataToolbar,
  EmptyState,
  PageHeader,
  SearchBar,
  ConfirmDialog,
  Pagination,
  StatusBadge,
} from "../../../components/ui";
import { authedFetch } from "../../../api/authClient";
import { dispatchNotice } from "../../../utils/notice";
import {
  extractSessionJobTitle,
  extractSessionScore,
  getSessionStatusMeta,
} from "../../../utils/interviewStatus";

const INTERVIEW_COLUMNS = [
  { key: "id", label: "Mã Session" },
  { key: "candidate", label: "Ứng viên" },
  { key: "position", label: "Vị trí" },
  { key: "cv", label: "CV sử dụng" },
  { key: "type", label: "Hình thức" },
  { key: "status", label: "Trạng thái" },
  { key: "score", label: "Điểm số" },
  { key: "created", label: "Ngày tạo" },
  { key: "actions", label: "Thao tác" },
];

function formatDate(value) {
  if (!value) return "Chưa có";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa có";
  return date.toLocaleString("vi-VN");
}

export default function AdminInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Delete session states
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadInterviews = async () => {
    setIsLoading(true);
    try {
      const data = await authedFetch(`/v1_0/admin/interviews?page=${page}&page_size=${pageSize}`);
      setInterviews(data?.items || []);
      setTotal(data?.total || 0);
    } catch (error) {
      dispatchNotice({
        tone: "danger",
        title: "Quản trị phỏng vấn",
        message: error?.message || "Không thể tải danh sách phỏng vấn.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInterviews();
  }, [page]);

  const handleDeleteSession = async () => {
    if (!sessionToDelete) return;
    setIsDeleting(true);
    try {
      await authedFetch(`/v1_0/interview-sessions/${sessionToDelete.id}`, {
        method: "DELETE",
      });
      dispatchNotice({
        tone: "success",
        title: "Xóa lượt phỏng vấn",
        message: `Đã xóa phiên phỏng vấn #${sessionToDelete.id} thành công.`,
      });
      setSessionToDelete(null);
      loadInterviews();
    } catch (err) {
      dispatchNotice({
        tone: "danger",
        title: "Xóa lượt phỏng vấn",
        message: err.message || "Không thể xóa phiên phỏng vấn.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredInterviews = useMemo(() => {
    if (!search.trim()) return interviews;
    const query = search.trim().toLowerCase();
    return interviews.filter(
      (item) =>
        item.id.toString().includes(query) ||
        item.candidate_name?.toLowerCase().includes(query) ||
        item.candidate_email?.toLowerCase().includes(query) ||
        extractSessionJobTitle(item).toLowerCase().includes(query)
    );
  }, [interviews, search]);

  const handleSubmitSearch = (e) => {
    e.preventDefault();
    setSearch(searchDraft);
  };

  const getStatusTone = (status) => getSessionStatusMeta(status).tone;

  const getStatusText = (status) => getSessionStatusMeta(status).label;

  const totalPages = Math.ceil(total / pageSize);

  return (
    <MainLayout>
      <div className="space-y-6">
        <DataToolbar>
          <form onSubmit={handleSubmitSearch} className="flex min-w-0 flex-1 gap-2">
            <SearchBar
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Tìm theo mã phiên, tên ứng viên, email hoặc vị trí..."
              className="flex-1"
            />
            <Button type="submit" variant="secondary" size="md">
              Tìm kiếm
            </Button>
          </form>
          <span className="pill pill-default">{total} phiên</span>
        </DataToolbar>

        <DataTable columns={INTERVIEW_COLUMNS}>
          {isLoading ? (
            <DataTableState colSpan={INTERVIEW_COLUMNS.length}>
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--color-primary)]" />
                Đang tải danh sách phỏng vấn...
              </span>
            </DataTableState>
          ) : null}

          {!isLoading && filteredInterviews.length === 0 ? (
            <DataTableState colSpan={INTERVIEW_COLUMNS.length} className="p-4">
              <EmptyState title="Không tìm thấy lượt phỏng vấn nào phù hợp" />
            </DataTableState>
          ) : null}

          {!isLoading
            ? filteredInterviews.map((session) => {
                const score = extractSessionScore(session);
                const isCompleted = session.status === "completed" && score !== null;
                const isPractice = session.session_type === "practice";
                const jobTitle = extractSessionJobTitle(session);
                const statusMeta = getSessionStatusMeta(session.status);

                return (
                  <tr key={session.id}>
                    <td className="font-extrabold text-[var(--color-text)]">
                      #{session.id}
                    </td>
                    <td>
                      <div className="min-w-0 text-sm">
                        <p className="font-bold text-[var(--color-text)] truncate">
                          {session.candidate_name || "Chưa cập nhật"}
                        </p>
                        <p className="text-xs text-[var(--color-text-muted)] flex items-center gap-1 mt-0.5 truncate">
                          <Mail size={12} /> {session.candidate_email}
                        </p>
                      </div>
                    </td>
                    <td className="text-sm font-semibold text-[var(--color-text)] max-w-[200px] truncate" title={jobTitle}>
                      {jobTitle}
                    </td>
                    <td className="text-xs text-[var(--color-text-muted)] max-w-[150px] truncate" title={session.cv_document_name || "Không sử dụng"}>
                      {session.cv_document_name || <span className="italic text-[var(--color-text-soft)]">Không sử dụng</span>}
                    </td>
                    <td>
                      <span
                        className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-[6px] border ${
                          isPractice
                            ? "bg-[var(--semantic-neutral-bg)] text-[var(--semantic-neutral-fg)] border-[var(--semantic-neutral-border)]"
                            : "bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary-border)]"
                        }`}
                      >
                        {isPractice ? "Luyện tập" : "Chính thức"}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={statusMeta.badgeStatus} tone={statusMeta.tone}>
                        {statusMeta.label}
                      </StatusBadge>
                    </td>
                    <td className="font-extrabold text-sm text-[var(--color-text)] tabular-nums">
                      {score !== null ? (
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-[6px] text-xs border ${
                            score >= 75
                              ? "bg-[var(--semantic-success-bg)] text-[var(--semantic-success-fg)] border-[var(--semantic-success-border)]"
                              : score >= 50
                              ? "bg-[var(--semantic-warning-bg)] text-[var(--semantic-warning-fg)] border-[var(--semantic-warning-border)]"
                              : "bg-[var(--semantic-error-bg)] text-[var(--semantic-error-fg)] border-[var(--semantic-error-border)]"
                          }`}
                        >
                          {score}%
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--color-text-muted)] font-normal">—</span>
                      )}
                    </td>
                    <td className="text-[var(--color-text-muted)] text-xs font-semibold">
                      {formatDate(session.created_at)}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        {isCompleted ? (
                          <button
                            type="button"
                            className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-[var(--surface-hover)] text-[var(--primary)] transition-colors cursor-pointer"
                            title="Xem báo cáo kết quả phỏng vấn"
                            onClick={() => window.open(`/phong-van/${session.id}/ket-qua`, "_blank")}
                          >
                            <ExternalLink size={15} />
                          </button>
                        ) : (
                          <div className="w-8 h-8" />
                        )}
                        <button
                          type="button"
                          className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-rose-50 hover:text-rose-600 text-[var(--color-text-muted)] transition-colors"
                          title="Xóa phiên phỏng vấn"
                          onClick={() => setSessionToDelete(session)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            : null}
        </DataTable>

        {totalPages > 1 && (
          <div className="flex justify-center pt-4">
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(sessionToDelete)}
        title="Xóa phiên phỏng vấn?"
        message={
          <div className="space-y-2">
            <p>
              Bạn có chắc chắn muốn xóa phiên phỏng vấn <strong>#{sessionToDelete?.id}</strong> của ứng viên{" "}
              <strong>{sessionToDelete?.candidate_email}</strong> không?
            </p>
            <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 [.app-theme-dark_&]:text-rose-200">
              Toàn bộ câu hỏi, bản ghi âm/hình và báo cáo đánh giá của phiên này sẽ bị xóa vĩnh viễn.
            </p>
          </div>
        }
        confirmLabel="Xóa phiên"
        isSubmitting={isDeleting}
        onCancel={() => setSessionToDelete(null)}
        onConfirm={handleDeleteSession}
      />
    </MainLayout>
  );
}
