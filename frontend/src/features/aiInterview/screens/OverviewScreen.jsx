import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  FileText,
  MapPin,
  Mic,
  Plus,
  UsersRound,
} from "lucide-react";
import { Button, EmptyState, StatusBadge } from "../../../components/ui";
import { useUser } from "../../UserContext";

const UNIVERSAL_CAREER_TOPICS = [
  "Nhân viên kinh doanh",
  "Chăm sóc khách hàng",
  "Kế toán",
  "Nhân viên khách sạn",
  "Marketing",
  "Công nghệ thông tin",
  "Kỹ thuật viên",
  "Giáo viên",
];

function clampScore(value) {
  if (value == null) return null;
  const score = Number(value);
  if (!Number.isFinite(score)) return null;
  return Math.max(0, Math.min(100, Math.round(score)));
}

/* ==========================================================================
   HR / RECRUITER WORKSPACE — Recruitment Operations Focus
   ========================================================================== */
function RecruiterDashboard({
  onManageDocuments,
  onOpenCandidates,
  onOpenReports,
  cvRows,
  jdRows,
  realSessions = [],
}) {
  const navigate = useNavigate();
  const sessionCount = realSessions.length;
  const candidateCount = Math.max(cvRows.length, sessionCount);
  const completedCount = realSessions.filter((s) => s.status === "completed").length;
  const highMatchCount = realSessions.filter((s) => (s.evaluation?.overall_score ?? 0) >= 80).length;

  const metrics = [
    { label: "Vị trí đang tuyển", value: jdRows.length, action: onManageDocuments },
    { label: "Hồ sơ ứng tuyển", value: candidateCount, action: onOpenCandidates || onOpenReports },
    { label: "Buổi phỏng vấn đã hoàn tất", value: completedCount, action: onOpenCandidates || onOpenReports },
    { label: "Cần HR xem xét ưu tiên", value: highMatchCount, action: onOpenCandidates || onOpenReports },
  ];

  const recentCandidates = useMemo(() => {
    if (realSessions.length) {
      return realSessions.slice(0, 6).map((s) => {
        const name =
          s.candidate_user?.name ||
          s.candidate_name ||
          s.candidate_email ||
          `Ứng viên #${s.id}`;
        const score = clampScore(s.evaluation?.overall_score);
        return {
          id: s.id,
          isSession: true,
          name,
          initial: name.charAt(0).toUpperCase(),
          role: s.job_posting?.title || "Chưa gắn vị trí",
          date: s.created_at ? new Date(s.created_at).toLocaleDateString("vi-VN") : "—",
          score,
          completed: s.status === "completed",
        };
      });
    }
    return cvRows.slice(0, 6).map((row) => ({
      id: row.id,
      isSession: false,
      name: row.name || row.fileName || "Hồ sơ ứng viên",
      initial: (row.name || row.fileName || "U").charAt(0).toUpperCase(),
      role: row.role && row.role !== "N/A" ? row.role : "Chưa gắn vị trí",
      date: row.updatedAt || "—",
      score: null,
      completed: false,
    }));
  }, [realSessions, cvRows]);

  return (
    <div className="role-workspace hr space-y-8">
      {/* Operational Action Bar — No duplicate page title (already in Topbar) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <p className="text-sm text-[var(--text-secondary)]">
          Theo dõi vị trí đang mở, hồ sơ mới và kết quả phỏng vấn cần xem xét.
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" onClick={onOpenCandidates || onOpenReports}>
            <UsersRound size={16} /> Danh sách ứng viên
          </Button>
          <Button variant="primary" onClick={onManageDocuments}>
            <Plus size={16} /> Tạo vị trí tuyển dụng
          </Button>
        </div>
      </div>

      {/* Unified Metric Strip (no repetitive bordered cards) */}
      <section className="ds-metric-strip" aria-label="Chỉ số tuyển dụng">
        {metrics.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.action}
            className="ds-metric-cell cursor-pointer"
          >
            <span className="text-xs font-semibold text-[var(--text-muted)]">{item.label}</span>
            <div className="flex items-baseline justify-between gap-2">
              <strong className="text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                {item.value}
              </strong>
              <ArrowRight size={15} className="text-[var(--text-muted)]" />
            </div>
          </button>
        ))}
      </section>

      {/* Asymmetric Operational Layout: 8 cols Candidate Table / 4 cols Open Positions */}
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Ứng viên cần xem xét</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Điểm AI chỉ mang tính tham khảo; quyết định tuyển dụng thuộc về nhà tuyển dụng.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={onOpenCandidates}>
              Xem tất cả <ArrowRight size={14} />
            </Button>
          </div>

          {recentCandidates.length ? (
            <div className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)]">
              <table className="ds-table w-full text-left">
                <thead>
                  <tr>
                    <th>Ứng viên</th>
                    <th>Vị trí ứng tuyển</th>
                    <th>Ngày</th>
                    <th>Nhận xét AI</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {recentCandidates.map((cand) => (
                    <tr
                      key={cand.id}
                      onClick={() =>
                        cand.isSession
                          ? navigate(`/dashboard/candidates/${cand.id}`)
                          : onOpenCandidates?.()
                      }
                      className="cursor-pointer"
                    >
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--primary-soft)] text-xs font-bold text-[var(--primary)]">
                            {cand.initial}
                          </span>
                          <span className="font-semibold text-[var(--text-primary)]">
                            {cand.name}
                          </span>
                        </div>
                      </td>
                      <td className="text-[var(--text-secondary)]">{cand.role}</td>
                      <td className="text-[var(--text-muted)] tabular-nums">{cand.date}</td>
                      <td className="tabular-nums font-semibold text-[var(--text-primary)]">
                        {cand.score != null ? `${cand.score}/100` : "Chưa có"}
                      </td>
                      <td>
                        <StatusBadge status={cand.completed ? "reviewing" : "pending"}>
                          {cand.completed ? "Chờ HR duyệt" : "Đang cập nhật"}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-8">
              <EmptyState
                icon={UsersRound}
                title="Chưa có ứng viên tham gia phỏng vấn"
                description="Tạo vị trí tuyển dụng mới để ứng viên có thể nộp hồ sơ và bắt đầu phỏng vấn."
                actionLabel="Tạo vị trí tuyển dụng"
                onAction={onManageDocuments}
              />
            </div>
          )}
        </section>

        <section className="lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Vị trí đang tuyển</h2>
            <Button variant="ghost" size="sm" onClick={onManageDocuments}>
              Quản lý <ArrowRight size={14} />
            </Button>
          </div>

          {jdRows.length ? (
            <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] ds-list-divider">
              {jdRows.slice(0, 6).map((jd) => (
                <button
                  key={jd.id}
                  type="button"
                  onClick={onManageDocuments}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-[var(--surface-hover)] cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {jd.title || jd.fileName || "Vị trí tuyển dụng"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                      {jd.company && jd.company !== "N/A" ? jd.company : "Doanh nghiệp"}
                      {jd.location ? ` · ${jd.location}` : ""}
                    </p>
                  </div>
                  <StatusBadge status="active">Đang mở</StatusBadge>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-8">
              <EmptyState
                icon={BriefcaseBusiness}
                title="Chưa có vị trí đang mở"
                description="Thêm mô tả công việc để bắt đầu tiếp nhận hồ sơ ứng viên."
                actionLabel="Thêm vị trí"
                onAction={onManageDocuments}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/* ==========================================================================
   USER / CANDIDATE PORTAL — Universal Career Experience
   ========================================================================== */
function CandidateDashboard({
  user,
  onOpenReports,
  onManageDocuments,
  onOpenMatch,
  onOpenJob,
  sessionsState,
  jobError,
  cvRows,
  jdRows,
  isDocumentLoading,
  realSessions = [],
}) {
  const navigate = useNavigate();
  const completedSessions = realSessions.filter((s) => s.status === "completed" && s.evaluation);
  const latestSession = completedSessions[0];
  const interviewScore = latestSession ? clampScore(latestSession.evaluation?.overall_score) : null;
  const availableJobs = jdRows.slice(0, 3);

  const hasCv = cvRows.length > 0;
  const hasSession = realSessions.length > 0;
  const hasCompleted = completedSessions.length > 0;

  const journeySteps = [
    {
      step: 1,
      label: "Chuẩn bị hồ sơ nghề nghiệp",
      done: hasCv,
      onClick: onManageDocuments,
    },
    {
      step: 2,
      label: "Chọn công việc mong muốn",
      done: hasSession,
      onClick: onOpenMatch,
    },
    {
      step: 3,
      label: "Luyện phỏng vấn với AI",
      done: hasCompleted,
      onClick: onOpenMatch,
    },
  ];

  return (
    <div className="role-workspace user space-y-8">
      {/* Focused Goal Header */}
      <section className="flex flex-col justify-between gap-5 border-b border-[var(--border)] pb-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-[28px] font-bold tracking-tight text-[var(--text-primary)] leading-tight sm:text-[32px]">
            {user?.name ? `Xin chào, ${user.name}` : "Chào mừng bạn đến với Interview AI"}
          </h1>
          <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
            {hasCompleted
              ? "Chọn luyện một buổi phỏng vấn mới hoặc xem lại nhận xét để cải thiện câu trả lời."
              : "Bắt đầu luyện phỏng vấn theo ngành nghề của bạn hoặc khám phá các công việc đang tuyển."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button
            variant="primary"
            size="lg"
            disabled={isDocumentLoading}
            onClick={() => navigate("/luyen-phong-van")}
          >
            <Mic size={17} /> Bắt đầu luyện phỏng vấn
          </Button>
          {!hasCv && (
            <Button variant="outline" size="lg" onClick={onManageDocuments}>
              <FileText size={17} /> Tải hồ sơ lên
            </Button>
          )}
        </div>
      </section>

      {/* Lightweight 3-Step Preparation Bar (shown only until user completes first interview) */}
      {!hasCompleted && (
        <section aria-label="Các bước chuẩn bị">
          <div className="grid gap-3 sm:grid-cols-3">
            {journeySteps.map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={item.onClick}
                className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-left transition hover:border-[var(--primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      item.done
                        ? "bg-[var(--semantic-success-bg)] text-[var(--semantic-success-fg)]"
                        : "bg-[var(--primary-soft)] text-[var(--primary)]"
                    }`}
                  >
                    {item.done ? <Check size={14} strokeWidth={2.5} /> : item.step}
                  </span>
                  <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {item.label}
                  </span>
                </div>
                <ArrowRight size={15} className="shrink-0 text-[var(--text-muted)]" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Clean 2-Column Workspace: Suggested Jobs (8 cols) + Latest Session (4 cols) — zero duplicate info */}
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="space-y-3 lg:col-span-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
              Việc làm gợi ý
            </h2>
            <Button variant="ghost" size="sm" onClick={onOpenMatch}>
              Xem tất cả <ArrowRight size={14} />
            </Button>
          </div>

          {availableJobs.length ? (
            <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] ds-list-divider">
              {availableJobs.map((job) => {
                const companyName =
                  job.company && job.company !== "N/A" ? job.company : "Doanh nghiệp tuyển dụng";
                return (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => onOpenJob(job.jobPostingId)}
                    className="group flex w-full flex-col justify-between gap-2 px-5 py-4 text-left transition hover:bg-[var(--surface-hover)] sm:flex-row sm:items-center cursor-pointer"
                  >
                    <div className="min-w-0 space-y-1">
                      <h3 className="truncate text-[15px] font-bold text-[var(--text-primary)] group-hover:text-[var(--primary)]">
                        {job.title || job.fileName || "Vị trí tuyển dụng"}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
                        <span className="font-medium">{companyName}</span>
                        {job.location ? (
                          <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                            <MapPin size={12} /> {job.location}
                          </span>
                        ) : null}
                        {job.workType ? (
                          <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                            <BriefcaseBusiness size={12} /> {job.workType}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[var(--primary)]">
                      Chi tiết <ArrowRight size={14} />
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-8">
              <EmptyState
                icon={BriefcaseBusiness}
                title={jobError || "Hiện chưa có công việc gợi ý"}
                description="Bạn vẫn có thể tự nhập tên công việc mong muốn trong mục Luyện phỏng vấn."
                actionLabel="Luyện phỏng vấn ngay"
                onAction={() => navigate("/luyen-phong-van")}
              />
            </div>
          )}
        </section>

        <section className="space-y-3 lg:col-span-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
              Phỏng vấn gần nhất
            </h2>
            {hasCompleted && (
              <Button variant="ghost" size="sm" onClick={onOpenReports}>
                Lịch sử <ArrowRight size={14} />
              </Button>
            )}
          </div>

          {latestSession ? (
            <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {latestSession.job_posting?.title ||
                    latestSession.practice_config?.target_role ||
                    "Buổi luyện phỏng vấn"}
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {interviewScore != null
                    ? `Điểm tham khảo: ${interviewScore}/100`
                    : "Đã hoàn tất buổi phỏng vấn"}
                </p>
              </div>
              <Button variant="secondary" className="w-full" onClick={onOpenReports}>
                Xem nhận xét & cải thiện
              </Button>
            </div>
          ) : (
            <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
              <p className="text-sm text-[var(--text-secondary)]">
                Bạn chưa có buổi phỏng vấn nào hoàn tất. Hãy thử một buổi luyện tập ngắn để nhận gợi ý cải thiện.
              </p>
              <Button variant="outline" className="w-full" onClick={() => navigate("/luyen-phong-van")}>
                Tạo buổi luyện tập đầu tiên
              </Button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function OverviewScreen({
  onStartInterview,
  onOpenReports,
  onManageDocuments,
  onOpenMatch,
  onOpenJob,
  sessionsState,
  jobError,
  onOpenCandidates,
  cvRows = [],
  jdRows = [],
  cvCount = 0,
  jdCount = 0,
  isDocumentLoading = false,
  realSessions = [],
}) {
  const { user } = useUser();
  const role = String(user?.role || "").toLowerCase();
  const isRecruiter = role.includes("hr") || role.includes("recruiter");
  const resolvedCvRows = cvRows.length
    ? cvRows
    : Array.from({ length: cvCount }, (_, index) => ({ id: `cv-${index}` }));
  const resolvedJdRows = jdRows.length
    ? jdRows
    : Array.from({ length: jdCount }, (_, index) => ({ id: `jd-${index}` }));

  if (isRecruiter) {
    return (
      <RecruiterDashboard
        onManageDocuments={onManageDocuments}
        onOpenCandidates={onOpenCandidates}
        onOpenReports={onOpenReports}
        onStartInterview={onStartInterview}
        cvRows={resolvedCvRows}
        jdRows={resolvedJdRows}
        isDocumentLoading={isDocumentLoading}
        realSessions={realSessions}
      />
    );
  }

  return (
    <CandidateDashboard
      onOpenJob={onOpenJob}
      sessionsState={sessionsState}
      jobError={jobError}
      user={user}
      onStartInterview={onStartInterview}
      onOpenReports={onOpenReports}
      onManageDocuments={onManageDocuments}
      onOpenMatch={onOpenMatch}
      cvRows={resolvedCvRows}
      jdRows={resolvedJdRows}
      isDocumentLoading={isDocumentLoading}
      realSessions={realSessions}
    />
  );
}
