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
      {/* Operational Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            Tổng quan tuyển dụng
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Theo dõi vị trí đang mở, hồ sơ mới và kết quả phỏng vấn cần xem xét.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" onClick={onOpenCandidates || onOpenReports}>
            <UsersRound size={16} /> Danh sách ứng viên
          </Button>
          <Button variant="primary" onClick={onManageDocuments}>
            <Plus size={16} /> Tạo vị trí tuyển dụng
          </Button>
        </div>
      </header>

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
    <div className="role-workspace user space-y-10">
      {/* Editorial Welcome Section — Calm, goal-oriented, zero gradient clutter */}
      <section className="flex flex-col justify-between gap-6 border-b border-[var(--border)] pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-medium text-[var(--text-muted)]">
            {isDocumentLoading
              ? "Đang tải không gian chuẩn bị của bạn…"
              : hasCompleted
                ? "Tiếp tục hành trình nâng cao kỹ năng phỏng vấn"
                : "Chuẩn bị tự tin cho buổi phỏng vấn tiếp theo"}
          </p>
          <h1 className="text-[30px] font-bold tracking-tight text-[var(--text-primary)] leading-tight sm:text-[34px]">
            {user?.name ? `Xin chào, ${user.name}` : "Chào mừng bạn đến với Interview AI"}
          </h1>
          <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
            {hasCompleted
              ? "Bạn đã hoàn thành buổi phỏng vấn gần đây. Hãy xem lại nhận xét chi tiết hoặc luyện tập thêm cho công việc mới."
              : hasCv
                ? "Hồ sơ của bạn đã sẵn sàng. Hãy chọn một công việc phù hợp hoặc bắt đầu ngay một buổi luyện phỏng vấn thực tế."
                : "Bạn có thể chọn công việc mong muốn để luyện phỏng vấn theo ngành nghề của mình, hoặc tải hồ sơ lên để nhận câu hỏi sát với kinh nghiệm thực tế."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button
            variant="primary"
            size="lg"
            disabled={isDocumentLoading}
            onClick={hasCv ? onOpenMatch : onManageDocuments}
          >
            {hasCv ? (
              <>
                <Mic size={17} /> Bắt đầu luyện phỏng vấn
              </>
            ) : (
              <>
                <FileText size={17} /> Tải hồ sơ lên
              </>
            )}
          </Button>
          <Button variant="outline" size="lg" onClick={hasCv ? onManageDocuments : onOpenMatch}>
            {hasCv ? (
              <>
                <FileText size={17} /> Hồ sơ nghề nghiệp ({cvRows.length})
              </>
            ) : (
              <>
                <BriefcaseBusiness size={17} /> Khám phá việc làm
              </>
            )}
          </Button>
        </div>
      </section>

      {/* Lightweight 3-Step Preparation Bar (shown until user completes full loop) */}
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

      {/* Goal-oriented Section 1: What job are you preparing for? (Universal multi-industry) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Bạn muốn chuẩn bị cho công việc nào?
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Chọn nhanh ngành nghề quan tâm để luyện phỏng vấn theo tình huống thực tế.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onOpenMatch}>
            Xem tất cả công việc <ArrowRight size={14} />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {UNIVERSAL_CAREER_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => navigate(`/viec-lam?q=${encodeURIComponent(topic)}`)}
              className="min-h-[44px] rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--primary)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] cursor-pointer"
            >
              {topic}
            </button>
          ))}
        </div>
      </section>

      {/* Goal-oriented Section 2: Recent Result & Improvement Highlight (only if user has sessions) */}
      {latestSession && (
        <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Buổi phỏng vấn gần nhất
              </span>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                {latestSession.job_posting?.title ||
                  latestSession.practice_config?.target_role ||
                  "Buổi luyện phỏng vấn"}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {interviewScore != null
                  ? `Mức độ thể hiện tham khảo từ AI: ${interviewScore}/100. Xem nhận xét cụ thể để biết điểm mạnh và câu trả lời cần cải thiện.`
                  : "Xem lại nhận xét chi tiết và gợi ý cách trả lời tốt hơn."}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Button variant="primary" onClick={onOpenReports}>
                Xem nhận xét & cải thiện <ArrowRight size={15} />
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Goal-oriented Section 3: Matching Jobs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Công việc phù hợp với bạn
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Xem mô tả công việc, kiểm tra mức độ phù hợp và luyện phỏng vấn sát yêu cầu thực tế.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onOpenMatch}>
            Xem tất cả <ArrowRight size={14} />
          </Button>
        </div>

        {availableJobs.length ? (
          <div className="grid gap-5 md:grid-cols-3">
            {availableJobs.map((job) => {
              const companyName =
                job.company && job.company !== "N/A" ? job.company : "Doanh nghiệp tuyển dụng";
              return (
                <article
                  key={job.id}
                  onClick={() => onOpenJob(job.jobPostingId)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onOpenJob(job.jobPostingId);
                  }}
                  className="group flex flex-col justify-between rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-muted)]">{companyName}</p>
                    <h3 className="mt-1.5 line-clamp-2 text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--primary)]">
                      {job.title || job.fileName || "Vị trí tuyển dụng"}
                    </h3>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
                      {job.location ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-[var(--text-muted)]" /> {job.location}
                        </span>
                      ) : null}
                      {job.workType ? (
                        <span className="inline-flex items-center gap-1">
                          <BriefcaseBusiness size={13} className="text-[var(--text-muted)]" />{" "}
                          {job.workType}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3.5 text-sm font-semibold text-[var(--primary)]">
                    <span>Xem mức độ phù hợp</span>
                    <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-8">
            <EmptyState
              icon={BriefcaseBusiness}
              title={jobError || "Hiện chưa có công việc gợi ý"}
              description="Bạn vẫn có thể tự nhập tên công việc mong muốn để bắt đầu luyện phỏng vấn ngay."
              actionLabel="Xem danh sách việc làm"
              onAction={onOpenMatch}
            />
          </div>
        )}
      </section>

      {/* Goal-oriented Section 4: Profile & Past Results (clean divider lists, no nested cards) */}
      {(hasCv || hasCompleted) && (
        <section className="grid gap-8 md:grid-cols-2">
          {hasCv && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  Hồ sơ nghề nghiệp của bạn
                </h2>
                <button
                  type="button"
                  onClick={onManageDocuments}
                  className="text-sm font-semibold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  Quản lý
                </button>
              </div>
              <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] ds-list-divider">
                {cvRows.slice(0, 4).map((cv) => (
                  <button
                    key={cv.id}
                    type="button"
                    onClick={onManageDocuments}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-[var(--surface-hover)] cursor-pointer"
                  >
                    <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {cv.name || cv.fileName}
                    </span>
                    <span className="shrink-0 text-xs text-[var(--text-muted)]">
                      {cv.updatedAt || "Đã tải lên"}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {hasCompleted && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  Kết quả & tiến bộ gần đây
                </h2>
                <button
                  type="button"
                  onClick={onOpenReports}
                  className="text-sm font-semibold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  Xem tất cả
                </button>
              </div>
              <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] ds-list-divider">
                {completedSessions.slice(0, 4).map((s) => {
                  const score = clampScore(s.evaluation?.overall_score);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={onOpenReports}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-[var(--surface-hover)] cursor-pointer"
                    >
                      <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                        {s.job_posting?.title || s.practice_config?.target_role || "Buổi phỏng vấn"}
                      </span>
                      <span className="shrink-0 text-sm font-bold text-[var(--primary)] tabular-nums">
                        {score != null ? `${score}/100` : "Hoàn tất"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}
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
