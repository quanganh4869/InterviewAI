import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileCheck2,
  FileText,
  Loader2,
  MapPin,
  Play,
  Sparkles,
  Target,
  Upload,
  WalletCards,
  X,
} from "lucide-react";
import { MainLayout } from "../../components/layout";
import {
  Button,
  EmptyState,
  FeedbackBanner,
  SearchBar,
  SectionCard,
  Skeleton,
  StateNoticeCard,
} from "../../components/ui";
import {
  analyzeCvJd,
  createInterviewSession,
  fetchCvJdAnalysisDetail,
  fetchCvJdAnalysisHistory,
  fetchJobPostingDetail,
  fetchMyDocuments,
  fetchMyInterviewSessions,
  fetchPublicJobPostings,
  uploadCvDocument,
} from "../../api";
import { matchesWorkFilter } from "../../utils/interviewStatus";

function field(value, fallback = "Chưa cập nhật") {
  return value ? String(value) : fallback;
}

function jobText(job) {
  return [job?.description, job?.requirements, job?.benefits].filter(Boolean).join("\n\n");
}

function excerpt(job, maxLen = 200) {
  const text = jobText(job).replace(/\s+/g, " ").trim();
  return text.length > maxLen ? `${text.slice(0, maxLen)}...` : text || "Xem chi tiết vị trí tuyển dụng.";
}

function clampPercent(value) {
  const num = Number(value || 0);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function buildPracticeStartPath({ jobPostingId, cvDocumentId, targetRole, level } = {}) {
  const params = new URLSearchParams();
  if (jobPostingId) params.set("jobPostingId", String(jobPostingId));
  if (cvDocumentId) params.set("cvDocumentId", String(cvDocumentId));
  if (targetRole) params.set("targetRole", targetRole);
  if (level) params.set("level", level);
  const query = params.toString();
  return query ? `/luyen-tap/tao-moi?${query}` : "/luyen-tap/tao-moi";
}

function PageShell({ children }) {
  return (
    <MainLayout>
      <div className="space-y-6">{children}</div>
    </MainLayout>
  );
}

function JobSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[1, 2, 3, 4].map((item) => (
        <SectionCard key={item}>
          <div className="grid gap-3">
            <Skeleton height={20} width="50%" />
            <Skeleton height={14} width="72%" />
            <Skeleton height={58} width="100%" />
          </div>
        </SectionCard>
      ))}
    </div>
  );
}

function MatchScoreGauge({ score = 0, size = 148 }) {
  const normalized = clampPercent(score);
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (normalized / 100) * circumference;

  const toneColor =
    normalized >= 80
      ? "var(--color-success)"
      : normalized >= 60
        ? "var(--color-primary)"
        : "var(--color-warning)";

  return (
    <div className="relative mx-auto flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={toneColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-extrabold tracking-tight text-[var(--color-text)]">{normalized}%</span>
        <span className="mt-0.5 text-xs font-bold text-[var(--color-primary)]">Độ phù hợp</span>
      </div>
    </div>
  );
}

export function CandidateJobsPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState("");
  const [workFilter, setWorkFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      try {
        const page = await fetchPublicJobPostings();
        if (!cancelled) {
          setJobs(page?.items || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || "Không thể tải danh sách việc làm.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchWork = matchesWorkFilter(job, workFilter);
      const matchQuery =
        !q ||
        `${job.title || ""} ${job.company || ""} ${job.location || ""} ${job.level || ""} ${job.work_type || ""}`
          .toLowerCase()
          .includes(q);
      return matchWork && matchQuery;
    });
  }, [jobs, query, workFilter]);

  return (
    <PageShell>
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <SearchBar
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm theo vị trí, công ty hoặc địa điểm..."
          className="md:max-w-sm"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: `Tất cả (${jobs.length})` },
            { id: "full-time", label: "Toàn thời gian" },
            { id: "hybrid", label: "Hybrid" },
            { id: "remote", label: "Remote" },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setWorkFilter(pill.id)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                workFilter === pill.id
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs"
                  : "bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? <JobSkeleton /> : null}
      {!isLoading && error ? (
        <StateNoticeCard tone="error" title="Không thể tải danh sách việc làm" message={error} />
      ) : null}
      {!isLoading && !error && !filteredJobs.length ? (
        <EmptyState title="Chưa có vị trí phù hợp" icon={BriefcaseBusiness} />
      ) : null}

      {!isLoading && !error && filteredJobs.length ? (
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredJobs.map((job) => {
            const company = field(job.company, "Doanh nghiệp");
            return (
              <button
                key={job.id}
                type="button"
                onClick={() => navigate(`/viec-lam/${job.id}`)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-left shadow-xs transition-all hover:-translate-y-1 hover:border-[var(--color-primary)] hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-base font-extrabold text-[var(--color-primary)]">
                      {company.charAt(0).toUpperCase()}
                    </span>
                    {job.level ? (
                      <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-text-muted)]">
                        {job.level}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-4 line-clamp-1 text-base font-bold text-[var(--color-text)] transition-colors group-hover:text-[var(--color-primary)]">
                    {job.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-[var(--color-text-muted)]">{company}</p>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
                    {job.location ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[var(--color-surface-muted)] px-2 py-1">
                        <MapPin size={12} /> {job.location}
                      </span>
                    ) : null}
                    {job.work_type ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[var(--color-surface-muted)] px-2 py-1">
                        <BriefcaseBusiness size={12} /> {job.work_type}
                      </span>
                    ) : null}
                    {job.deadline ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[var(--color-surface-muted)] px-2 py-1">
                        <CalendarDays size={12} /> {job.deadline}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                    {excerpt(job)}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-3.5 text-xs font-bold text-[var(--color-primary)]">
                  <span>Xem chi tiết & Đối chiếu CV</span>
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </section>
      ) : null}
    </PageShell>
  );
}

export function CandidateJobDetailPage() {
  const navigate = useNavigate();
  const { jobPostingId } = useParams();
  const [job, setJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [existingAnalysisId, setExistingAnalysisId] = useState(null);
  const [existingCvId, setExistingCvId] = useState(null);
  const [cvs, setCvs] = useState([]);
  const [mySessions, setMySessions] = useState([]);
  const [isStartingOfficial, setIsStartingOfficial] = useState(false);
  const [isStartingPractice, setIsStartingPractice] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      try {
        const [detail, historyData, sessionsData, docsData] = await Promise.all([
          fetchJobPostingDetail({ postingId: jobPostingId }),
          fetchCvJdAnalysisHistory({ page: 1, pageSize: 50 }).catch(() => null),
          fetchMyInterviewSessions().catch(() => null),
          fetchMyDocuments({ documentType: "cv" }).catch(() => null),
        ]);
        if (!cancelled) {
          setJob(detail);
          const match = (historyData?.items || historyData || []).find(
            (h) => String(h.job_posting_id) === String(jobPostingId),
          );
          if (match) {
            setExistingAnalysisId(match.id);
            setExistingCvId(match.cv_document_id);
          }
          setMySessions(sessionsData?.items || sessionsData || []);
          setCvs(docsData?.items || docsData || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || "Không thể tải chi tiết công việc.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [jobPostingId]);

  const hasCompletedOfficial = useMemo(() => {
    const activeSessionStatuses = ["created", "questions_generated", "in_progress", "transcribing"];
    return mySessions.some(
      (s) =>
        s.session_type === "official" &&
        String(s.job_posting_id) === String(jobPostingId) &&
        !activeSessionStatuses.includes(s.status),
    );
  }, [mySessions, jobPostingId]);

  const startOfficialInterview = async () => {
    if (!existingAnalysisId) return;
    setIsStartingOfficial(true);
    try {
      const session = await createInterviewSession({ sessionType: "official", analysisId: existingAnalysisId });
      navigate(`/phong-van/${session.id}/phong`);
    } catch (err) {
      setError(err?.message || "Không thể tạo phòng phỏng vấn chính thức.");
    } finally {
      setIsStartingOfficial(false);
    }
  };

  const startPracticeInterview = async () => {
    if (!job) return;
    setIsStartingPractice(true);
    navigate(
      buildPracticeStartPath({
        jobPostingId: job.id,
        cvDocumentId: existingCvId || cvs[0]?.id || "",
        targetRole: job.title || "",
        level: job.level || "",
      }),
    );
  };

  const companyName = field(job?.company, "Doanh nghiệp");

  return (
    <PageShell>
      <div className="space-y-5">
        {isLoading ? <JobSkeleton /> : null}
        {!isLoading && error ? (
          <StateNoticeCard
            tone="error"
            title="Không thể mở chi tiết công việc"
            message={error}
            onBack={() => navigate("/viec-lam")}
          />
        ) : null}
        {!isLoading && hasCompletedOfficial ? (
          <FeedbackBanner
            tone="success"
            title="Đã hoàn thành phỏng vấn chính thức"
            message="Kết quả phỏng vấn của bạn cho vị trí này đã được chuyển tới Nhà tuyển dụng."
          />
        ) : null}

        {!isLoading && job ? (
          <>
            <header className="rounded-3xl border border-[var(--color-primary-border)] bg-gradient-to-br from-[var(--color-primary-soft)] via-[var(--color-surface)] to-[var(--color-surface)] p-6 shadow-sm">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[var(--color-primary)] text-xl font-extrabold text-white shadow-sm">
                    {companyName.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 space-y-2">
                    <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">{job.title}</h1>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)]">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-[var(--color-text)]">
                        <Building2 size={13} className="text-[var(--color-primary)]" /> {companyName}
                      </span>
                      {job.location ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1">
                          <MapPin size={13} className="text-[var(--color-primary)]" /> {job.location}
                        </span>
                      ) : null}
                      {job.salary ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1">
                          <WalletCards size={13} className="text-[var(--color-primary)]" /> {job.salary}
                        </span>
                      ) : null}
                      {job.level ? (
                        <span className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1">
                          {job.level}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button onClick={startPracticeInterview} isLoading={isStartingPractice} variant="outline">
                    <Play size={15} /> Luyện tập
                  </Button>
                  {existingAnalysisId ? (
                    <>
                      <Button
                        onClick={() => navigate(`/bao-cao-cv-jd/${existingAnalysisId}`)}
                        variant="secondary"
                      >
                        <FileCheck2 size={15} /> Báo cáo CV/JD
                      </Button>
                      <Button
                        onClick={() => navigate(`/viec-lam/${job.id}/so-sanh-cv`)}
                        variant="outline"
                      >
                        <ArrowLeftRight size={15} /> Đối chiếu lại
                      </Button>
                      <Button
                        onClick={startOfficialInterview}
                        isLoading={isStartingOfficial}
                        disabled={hasCompletedOfficial}
                        variant="primary"
                      >
                        <Play size={15} /> Phỏng vấn chính thức
                      </Button>
                    </>
                  ) : (
                    <Button onClick={() => navigate(`/viec-lam/${job.id}/so-sanh-cv`)} variant="primary">
                      <ArrowLeftRight size={15} /> Đối chiếu CV với JD
                    </Button>
                  )}
                </div>
              </div>
            </header>

            <section className="grid gap-5 lg:grid-cols-[310px_minmax(0,1fr)]">
              <SectionCard title="Thông tin tuyển dụng">
                <div className="grid gap-2.5 text-sm">
                  {[
                    ["Công ty", job.company],
                    ["Địa điểm", job.location],
                    ["Mức lương", job.salary],
                    ["Hình thức", job.work_type],
                    ["Kinh nghiệm", job.experience],
                    ["Cấp bậc", job.level],
                    ["Hạn nộp", job.deadline],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3.5 py-2.5"
                    >
                      <span className="text-xs font-semibold text-[var(--color-text-muted)]">{label}</span>
                      <strong className="text-right text-xs font-bold text-[var(--color-text)]">{field(value)}</strong>
                    </div>
                  ))}
                </div>
              </SectionCard>

              <div className="grid gap-5">
                <SectionCard title="Mô tả công việc">
                  <p className="whitespace-pre-line text-sm leading-7 text-[var(--color-text)]">
                    {field(job.description, "Chưa có mô tả.")}
                  </p>
                </SectionCard>
                <SectionCard title="Yêu cầu ứng viên">
                  <p className="whitespace-pre-line text-sm leading-7 text-[var(--color-text)]">
                    {field(job.requirements, "Chưa có yêu cầu.")}
                  </p>
                </SectionCard>
                <SectionCard title="Quyền lợi">
                  <p className="whitespace-pre-line text-sm leading-7 text-[var(--color-text)]">
                    {field(job.benefits, "Chưa có quyền lợi.")}
                  </p>
                </SectionCard>
              </div>
            </section>
          </>
        ) : null}
      </div>
    </PageShell>
  );
}

export function CandidateJobComparePage() {
  const navigate = useNavigate();
  const { jobPostingId } = useParams();
  const fileInputRef = useRef(null);
  const [job, setJob] = useState(null);
  const [cvs, setCvs] = useState([]);
  const [selectedCvId, setSelectedCvId] = useState("");
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const [loadingProgress, setLoadingProgress] = useState(10);
  const [step1Status, setStep1Status] = useState("active");
  const [step1Subtitle, setStep1Subtitle] = useState("Đang tải dữ liệu...");
  const [step2Status, setStep2Status] = useState("pending");
  const [step2Subtitle, setStep2Subtitle] = useState("Đang chờ...");
  const [step3Status, setStep3Status] = useState("pending");
  const [step3Subtitle, setStep3Subtitle] = useState("Đang chờ...");

  const selectedCv = useMemo(
    () => cvs.find((item) => String(item.id) === String(selectedCvId)),
    [cvs, selectedCvId],
  );

  async function loadData() {
    setIsLoading(true);
    try {
      const [detail, docs] = await Promise.all([
        fetchJobPostingDetail({ postingId: jobPostingId }),
        fetchMyDocuments({ documentType: "cv" }),
      ]);
      const rows = docs?.items || docs || [];
      setJob(detail);
      setCvs(rows);
      setSelectedCvId((current) => current || (rows[0]?.id ? String(rows[0].id) : ""));
      setError("");
    } catch (err) {
      setError(err?.message || "Không thể tải dữ liệu so sánh.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [jobPostingId]);

  const uploadSelectedFile = async () => {
    if (!file) return null;
    setIsUploading(true);
    try {
      const uploaded = await uploadCvDocument({ file, targetRole: job?.title || "" });
      await loadData();
      const newId = uploaded?.id || uploaded?.document_id || "";
      setSelectedCvId(String(newId));
      return newId;
    } finally {
      setIsUploading(false);
    }
  };

  const analyze = async () => {
    setError("");
    setLoadingProgress(10);
    setStep1Status("active");
    setStep1Subtitle(file ? "Đang tải lên tệp CV PDF..." : "Đang kiểm tra thông tin CV...");
    setStep2Status("pending");
    setStep2Subtitle("Đang chờ...");
    setStep3Status("pending");
    setStep3Subtitle("Đang chờ...");

    setIsAnalyzing(true);
    let progressTimer = null;

    try {
      let cvId = selectedCvId;
      if (file) {
        setIsUploading(true);
        const uploadedId = await uploadSelectedFile();
        cvId = uploadedId;
        setIsUploading(false);
      }

      setStep1Status("done");
      setStep1Subtitle(file ? "Đã tải lên CV" : "Đã chọn CV");
      setStep2Status("active");
      setStep2Subtitle("Đang đọc và trích xuất nội dung...");
      setLoadingProgress(40);

      if (!cvId) throw new Error("Vui lòng chọn hoặc tải lên CV PDF.");

      let currentProgress = 40;
      progressTimer = setInterval(() => {
        currentProgress = Math.min(currentProgress + Math.floor(Math.random() * 3) + 1, 95);
        setLoadingProgress(currentProgress);
        if (currentProgress > 65 && currentProgress <= 80) {
          setStep2Status("done");
          setStep2Subtitle("Trích xuất hoàn tất");
          setStep3Status("active");
          setStep3Subtitle("Đang đối chiếu năng lực & chấm điểm...");
        }
      }, 350);

      const result = await analyzeCvJd({ cvDocumentId: cvId, jobPostingId });

      if (progressTimer) clearInterval(progressTimer);

      setStep2Status("done");
      setStep2Subtitle("Trích xuất hoàn tất");
      setStep3Status("done");
      setStep3Subtitle("Hoàn tất");
      setLoadingProgress(100);

      await new Promise((resolve) => setTimeout(resolve, 500));
      navigate(`/bao-cao-cv-jd/${result.id}`);
    } catch (err) {
      if (progressTimer) clearInterval(progressTimer);
      setError(err?.message || "Không thể phân tích CV/JD.");
      setIsAnalyzing(false);
      setIsUploading(false);
    }
  };

  if (isAnalyzing || isUploading) {
    const steps = [
      { title: "Đọc tài liệu CV", subtitle: step1Subtitle, status: step1Status },
      { title: "Trích xuất kỹ năng & kinh nghiệm", subtitle: step2Subtitle, status: step2Status },
      { title: "Đối chiếu yêu cầu JD & chấm điểm", subtitle: step3Subtitle, status: step3Status },
    ];

    return (
      <PageShell>
        <div className="mx-auto max-w-xl py-10">
          <div className="rounded-3xl border border-[var(--color-primary-border)] bg-[var(--color-surface)] p-7 shadow-md">
            <div className="flex flex-col items-center text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <Sparkles className="h-7 w-7 animate-pulse" />
              </span>
              <h2 className="mt-4 text-xl font-bold text-[var(--color-text)]">AI đang đối chiếu CV & JD</h2>
            </div>

            <div className="mt-6 space-y-3">
              {steps.map((item) => (
                <div
                  key={item.title}
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 transition ${
                    item.status === "done"
                      ? "border-emerald-500/30 bg-emerald-500/10"
                      : item.status === "active"
                        ? "border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]"
                        : "border-[var(--color-border)] bg-[var(--color-surface-muted)]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.status === "done" ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-success)]" />
                    ) : item.status === "active" ? (
                      <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[var(--color-primary)]" />
                    ) : (
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--color-border)]" />
                    )}
                    <strong className="text-sm font-bold text-[var(--color-text)]">{item.title}</strong>
                  </div>
                  <span className="text-xs font-semibold text-[var(--color-text-muted)]">{item.subtitle}</span>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-xs font-bold">
                <span className="text-[var(--color-text-muted)]">Tiến độ phân tích</span>
                <span className="text-[var(--color-primary)]">{loadingProgress}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                <div
                  className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-300"
                  style={{ width: `${loadingProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  const activeCvLabel = file?.name || selectedCv?.file_name || selectedCv?.name || "Chưa chọn CV";

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">Đối chiếu CV với JD</h1>
        </div>

        {isLoading ? <JobSkeleton /> : null}

        {!isLoading ? (
          <>
            <div className="grid items-center gap-4 rounded-3xl border border-[var(--color-primary-border)] bg-gradient-to-r from-[var(--color-primary-soft)] via-[var(--color-surface)] to-[var(--color-primary-soft)] p-5 shadow-xs md:grid-cols-[1fr_auto_1fr]">
              <div className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
                <img
                  src="/illustrations/cv-jd-match-3d.jpg"
                  alt="Đối chiếu CV và JD 3D"
                  className="h-11 w-11 shrink-0 rounded-xl border border-[var(--color-border)] object-cover"
                />
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-[var(--color-text-muted)]">Hồ sơ ứng viên</span>
                  <strong className="block truncate text-sm font-bold text-[var(--color-text)]">{activeCvLabel}</strong>
                </div>
              </div>

              <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[var(--color-primary)] text-white shadow-sm">
                <ArrowLeftRight size={17} />
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <BriefcaseBusiness size={19} />
                </span>
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-[var(--color-text-muted)]">Vị trí mục tiêu</span>
                  <strong className="block truncate text-sm font-bold text-[var(--color-text)]">
                    {job?.title || "Vị trí tuyển dụng"}
                  </strong>
                </div>
              </div>
            </div>

            {error ? (
              <FeedbackBanner
                tone="error"
                title="Đối chiếu chưa thành công"
                message={error}
                onDismiss={() => setError("")}
              />
            ) : null}

            <section className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
                  <h2 className="mb-4 text-base font-bold text-[var(--color-text)]">Chọn CV đã lưu</h2>

                  {cvs.length > 0 ? (
                    <div className="grid gap-2.5">
                      {cvs.map((cv) => {
                        const label = cv.file_name || cv.name || `CV #${cv.id}`;
                        const isSelected = !file && String(selectedCvId) === String(cv.id);
                        return (
                          <button
                            key={cv.id}
                            type="button"
                            onClick={() => {
                              setFile(null);
                              setSelectedCvId(String(cv.id));
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition ${
                              isSelected
                                ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                                : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary-border)] hover:bg-[var(--color-surface-muted)]"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                                  isSelected
                                    ? "bg-[var(--color-primary)] text-white"
                                    : "bg-[var(--color-surface-muted)] text-[var(--color-primary)]"
                                }`}
                              >
                                <FileText size={18} />
                              </span>
                              <span className="truncate text-sm font-bold text-[var(--color-text)]">{label}</span>
                            </div>
                            <span
                              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                                isSelected
                                  ? "bg-[var(--color-primary)] text-white"
                                  : "border border-[var(--color-border)] text-transparent"
                              }`}
                            >
                              <CheckCircle2 size={15} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 text-sm font-medium text-[var(--color-text-muted)]">
                      Chưa có CV lưu sẵn. Hãy tải tệp PDF bên dưới.
                    </div>
                  )}

                  <div className="mt-5 border-t border-[var(--color-border)] pt-5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(event) => setFile(event.target.files?.[0] || null)}
                    />
                    {file ? (
                      <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[var(--color-primary)] bg-[var(--color-primary-soft)] px-4 py-3.5">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary)] text-white">
                            <Upload size={18} />
                          </span>
                          <strong className="truncate text-sm font-bold text-[var(--color-text)]">{file.name}</strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFile(null)}
                          className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:text-[var(--color-danger)]"
                          aria-label="Xóa tệp đã chọn"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const dropped = e.dataTransfer?.files?.[0];
                          if (dropped) setFile(dropped);
                        }}
                        className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-[var(--color-primary-border)] bg-[var(--color-surface-muted)] px-4 py-5 text-sm font-bold text-[var(--color-primary)] transition hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-soft)]"
                      >
                        <Upload size={18} /> Tải lên tệp CV PDF mới
                      </button>
                    )}
                  </div>

                  <div className="mt-6">
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full justify-center"
                      onClick={analyze}
                      isLoading={isAnalyzing || isUploading}
                      disabled={!selectedCvId && !file}
                    >
                      <Sparkles size={17} /> Chấm điểm độ phù hợp ngay
                    </Button>
                  </div>
                </div>
              </div>

              <aside className="space-y-5 lg:col-span-5">
                {job ? (
                  <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
                    <h2 className="text-base font-bold text-[var(--color-text)]">{job.title}</h2>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold text-[var(--color-text-muted)]">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1">
                        <Building2 size={12} className="text-[var(--color-primary)]" /> {field(job.company, "Doanh nghiệp")}
                      </span>
                      {job.location ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1">
                          <MapPin size={12} className="text-[var(--color-primary)]" /> {job.location}
                        </span>
                      ) : null}
                      {job.level ? (
                        <span className="inline-flex items-center rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1">
                          {job.level}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-4 line-clamp-5 whitespace-pre-line rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 text-xs leading-relaxed text-[var(--color-text)]">
                      {field(job.requirements || job.description, "Đang cập nhật yêu cầu chi tiết.")}
                    </p>
                  </div>
                ) : null}

                <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
                  <h3 className="mb-3 text-sm font-bold text-[var(--color-text)]">Hạng mục AI đánh giá</h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {["Phù hợp nội dung", "Kỹ năng chuyên môn", "Kinh nghiệm thực tế", "Đề xuất phỏng vấn"].map(
                      (item) => (
                        <div
                          key={item}
                          className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-2.5 text-xs font-bold text-[var(--color-text)]"
                        >
                          <Target size={14} className="shrink-0 text-[var(--color-primary)]" />
                          <span>{item}</span>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </aside>
            </section>
          </>
        ) : null}
      </div>
    </PageShell>
  );
}

export function CvJdReportPage() {
  const navigate = useNavigate();
  const { analysisId } = useParams();
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mySessions, setMySessions] = useState([]);
  const [isStartingOfficial, setIsStartingOfficial] = useState(false);
  const [isStartingPractice, setIsStartingPractice] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      try {
        const [detail, sessionsData] = await Promise.all([
          fetchCvJdAnalysisDetail({ analysisId }),
          fetchMyInterviewSessions().catch(() => null),
        ]);
        if (!cancelled) {
          setReport(detail);
          setMySessions(sessionsData?.items || sessionsData || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || "Không thể tải báo cáo CV/JD.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [analysisId]);

  const hasCompletedOfficial = useMemo(() => {
    if (!report?.job_posting_id) return false;
    const activeSessionStatuses = ["created", "questions_generated", "in_progress", "transcribing"];
    return mySessions.some(
      (s) =>
        s.session_type === "official" &&
        String(s.job_posting_id) === String(report.job_posting_id) &&
        !activeSessionStatuses.includes(s.status),
    );
  }, [mySessions, report]);

  const startOfficialInterview = async () => {
    setIsStartingOfficial(true);
    try {
      const session = await createInterviewSession({ sessionType: "official", analysisId });
      navigate(`/phong-van/${session.id}/phong`);
    } catch (err) {
      setError(err?.message || "Không thể tạo phòng phỏng vấn.");
    } finally {
      setIsStartingOfficial(false);
    }
  };

  const startPracticeInterview = async () => {
    if (!report) return;
    setIsStartingPractice(true);
    navigate(
      buildPracticeStartPath({
        jobPostingId: report.job_posting_id || "",
        cvDocumentId: report.cv_document_id || "",
        targetRole: report.job_title_snapshot || "",
      }),
    );
  };

  const gap = report?.skill_gap || {};
  const breakdown = report?.score_breakdown || {};

  return (
    <PageShell>
      <div className="space-y-6">
        {isLoading ? <JobSkeleton /> : null}
        {!isLoading && error ? (
          <StateNoticeCard
            tone="error"
            title="Không thể mở báo cáo đối chiếu"
            message={error}
            onBack={() => navigate("/viec-lam")}
          />
        ) : null}
        {!isLoading && hasCompletedOfficial ? (
          <FeedbackBanner
            tone="success"
            title="Đã hoàn thành phỏng vấn chính thức"
            message="Kết quả phỏng vấn của bạn cho vị trí này đã được gửi tới Nhà tuyển dụng."
          />
        ) : null}

        {!isLoading && report ? (
          <>
            {report.job_posting_id ? (
              <div className="flex flex-wrap items-center justify-end gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(`/viec-lam/${report.job_posting_id}/so-sanh-cv`)}
                >
                  <ArrowLeftRight size={14} /> Chọn CV khác để đối chiếu
                </Button>
              </div>
            ) : null}

            <header className="rounded-3xl border border-[var(--color-primary-border)] bg-gradient-to-br from-[var(--color-primary-soft)] via-[var(--color-surface)] to-[var(--color-surface)] p-6 shadow-sm">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2">
                  <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">
                    {report.job_title_snapshot || "Kết quả đối chiếu CV & JD"}
                  </h1>
                  {report.cv_file_name_snapshot ? (
                    <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1 text-xs font-bold text-[var(--color-primary)]">
                      <FileText size={13} /> {report.cv_file_name_snapshot}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button onClick={startPracticeInterview} isLoading={isStartingPractice} variant="outline">
                    <Play size={15} /> Luyện tập phỏng vấn
                  </Button>
                  {report.job_posting_id ? (
                    <Button
                      onClick={startOfficialInterview}
                      isLoading={isStartingOfficial}
                      disabled={hasCompletedOfficial}
                      variant="primary"
                    >
                      <Play size={15} /> Phỏng vấn chính thức
                    </Button>
                  ) : null}
                </div>
              </div>
            </header>

            <section className="grid gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
              <aside className="space-y-5">
                <SectionCard title="Tổng điểm phù hợp">
                  <div className="py-2">
                    <MatchScoreGauge score={report.overall_score} />
                  </div>

                  <div className="mt-5 space-y-3.5 border-t border-[var(--color-border)] pt-5">
                    {[
                      ["Phù hợp nội dung", breakdown.semantic_score],
                      ["Kỹ năng yêu cầu", breakdown.skill_score],
                      ["Kinh nghiệm liên quan", breakdown.experience_score],
                      ["Độ tin cậy", breakdown.confidence],
                    ].map(([label, value]) => {
                      const pct = clampPercent(value);
                      return (
                        <div key={label} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-[var(--color-text-muted)]">{label}</span>
                            <span className="text-[var(--color-text)]">{pct}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                            <div
                              className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SectionCard>
              </aside>

              <div className="grid gap-5">
                <SectionCard title="Đối chiếu kỹ năng">
                  <div className="grid gap-4 md:grid-cols-2">
                    <SkillList title="Kỹ năng đáp ứng" items={gap.matched_hard_skills || []} isPositive />
                    <SkillList title="Kỹ năng cần bổ sung" items={gap.missing_hard_skills || []} isPositive={false} />
                  </div>
                </SectionCard>

                <SectionCard title="Nhận định tổng quan">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--color-text)]">
                    {report.executive_summary}
                  </p>
                </SectionCard>

                <SectionCard title="Đánh giá kinh nghiệm">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--color-text)]">
                    {report.deep_experience_alignment}
                  </p>
                </SectionCard>

                <SectionCard title="Đề xuất chuẩn bị trước phỏng vấn">
                  <div className="grid gap-2.5">
                    {(report.actionable_recommendations || []).map((item, idx) => (
                      <div
                        key={item}
                        className="flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-3 text-sm leading-6 text-[var(--color-text)]"
                      >
                        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">
                          {idx + 1}
                        </span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>
            </section>
          </>
        ) : null}
      </div>
    </PageShell>
  );
}

function SkillList({ title, items, isPositive }) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        isPositive
          ? "border-emerald-500/25 bg-emerald-500/5"
          : "border-amber-500/25 bg-amber-500/5"
      }`}
    >
      <div className="flex items-center gap-2">
        {isPositive ? (
          <CheckCircle2 size={16} className="text-[var(--color-success)]" />
        ) : (
          <AlertCircle size={16} className="text-[var(--color-warning)]" />
        )}
        <h4 className="text-sm font-bold text-[var(--color-text)]">{title}</h4>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.length ? (
          items.map((item) => (
            <span
              key={item}
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                isPositive
                  ? "border-emerald-500/30 bg-emerald-500/10 text-[var(--color-success)]"
                  : "border-amber-500/30 bg-amber-500/10 text-[var(--color-warning)]"
              }`}
            >
              {item}
            </span>
          ))
        ) : (
          <span className="text-xs font-medium text-[var(--color-text-muted)]">Không có dữ liệu</span>
        )}
      </div>
    </div>
  );
}
