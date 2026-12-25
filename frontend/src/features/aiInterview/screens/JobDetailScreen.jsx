import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock3,
  FileSearch,
  FileText,
  MapPin,
  Play,
  Sparkles,
  WalletCards,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  FeedbackBanner,
  LoadingModal,
  Pill,
  ProgressLine,
  StatusBadge,
} from "../../../components/ui";

function buildTextFromUploadedJd(jd) {
  if (!jd) return "";
  const hasStructuredContent = Boolean(jd.description || jd.requirements || jd.benefits);
  return [
    jd.title || "",
    jd.company || "",
    jd.location ? `Địa điểm: ${jd.location}` : "",
    jd.salary ? `Mức lương: ${jd.salary}` : "",
    jd.workType ? `Hình thức: ${jd.workType}` : "",
    jd.experience ? `Kinh nghiệm: ${jd.experience}` : "",
    jd.level ? `Cấp bậc: ${jd.level}` : "",
    jd.deadline ? `Hạn nộp: ${jd.deadline}` : "",
    jd.description ? `Mô tả công việc:\n${jd.description}` : "",
    jd.requirements ? `Yêu cầu:\n${jd.requirements}` : "",
    jd.benefits ? `Quyền lợi:\n${jd.benefits}` : "",
    hasStructuredContent ? "" : jd.summary || "",
  ]
    .filter(Boolean)
    .join("\n\n")
    .trim();
}

function getJobListInfo(job) {
  return [
    job?.experience ? `Kinh nghiệm: ${job.experience}` : "",
    job?.level ? `Cấp bậc: ${job.level}` : "",
    job?.deadline ? `Hạn nộp: ${job.deadline}` : "",
  ]
    .filter(Boolean)
    .join(" • ");
}

function ScoreCircle({ score, active }) {
  const size = 116;
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = active ? Math.max(0, Math.min(100, Math.round(Number(score || 0)))) : 0;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={stroke}
        />
        {active ? (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={pct >= 80 ? "var(--color-success)" : "var(--color-primary)"}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        ) : null}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-extrabold text-[var(--color-text)]">
          {active ? `${pct}%` : "--"}
        </span>
        <span className="text-xs font-bold text-[var(--color-primary)]">
          {active ? "Độ khớp" : "Chưa chấm"}
        </span>
      </div>
    </div>
  );
}

export function JobDetailScreen({
  userRole = "",
  selectedJd,
  jdRows = [],
  onSelectJd,
  cvRows = [],
  onCompareCvJd,
  onBack,
  onBackToJobList,
  onStartInterview,
  onStartPractice,
  publicJobsError = "",
  showBack = false,
  managementOnly = false,
}) {
  const [compareState, setCompareState] = useState("idle");
  const [compareResult, setCompareResult] = useState(null);
  const [compareError, setCompareError] = useState("");
  const [compareOpen, setCompareOpen] = useState(false);
  const [selectedCvId, setSelectedCvId] = useState("");
  const [jdSource, setJdSource] = useState("selected");
  const [jdInputText, setJdInputText] = useState("");
  const isManualJdInput = jdSource === "manual";

  const selectedJdText = useMemo(() => buildTextFromUploadedJd(selectedJd), [selectedJd]);

  useEffect(() => {
    setCompareState("idle");
    setCompareResult(null);
    setCompareError("");
    setCompareOpen(false);
    setSelectedCvId("");
    setJdSource("selected");
    setJdInputText(selectedJdText);
  }, [selectedJd?.id, selectedJdText]);

  useEffect(() => {
    if (jdSource === "selected") {
      setJdInputText(selectedJdText);
      return;
    }

    if (jdSource.startsWith("uploaded:")) {
      const jdId = Number(jdSource.split(":")[1] || 0);
      const target = jdRows.find((item) => Number(item.id) === jdId);
      setJdInputText(buildTextFromUploadedJd(target));
    }
  }, [jdSource, jdRows, selectedJdText]);

  const handleCompare = async () => {
    const finalJdText = String(jdInputText || "").trim();

    if (!selectedJd && jdSource !== "manual" && !jdSource.startsWith("uploaded:")) {
      setCompareError("Bạn chưa có JD. Hãy tải JD lên hoặc nhập tay nội dung JD.");
      return;
    }

    if (!finalJdText) {
      setCompareError("Vui lòng nhập nội dung JD trước khi so sánh.");
      return;
    }

    setCompareOpen(false);
    setCompareError("");
    setCompareState("loading");

    try {
      const result = await onCompareCvJd?.({
        cvDocumentId: Number(selectedCvId),
        jdText: finalJdText,
      });

      if (!result) {
        throw new Error("Không nhận được kết quả phân tích.");
      }

      setCompareResult({
        total: Math.round(Number(result.match_score || 0)),
        cvId: Number(selectedCvId),
        met: Array.isArray(result.matched_skills) ? result.matched_skills : [],
        missing: Array.isArray(result.missing_skills) ? result.missing_skills : [],
        semanticScore: Number(result.semantic_score || 0),
        skillScore: Number(result.skill_score || 0),
        experienceScore: Number(result.experience_score || 0),
        recommendation: result.recommendation || "Chưa có",
        evaluation: result.evaluation || "",
      });
      setCompareState("done");
    } catch (error) {
      setCompareState("idle");
      setCompareError(error?.message || "Không thể chấm điểm CV/JD.");
    }
  };

  const hasCvs = cvRows.length > 0;
  const normalizedRole = String(userRole || "").toLowerCase();
  const isRecruiter = normalizedRole.includes("hr") || normalizedRole.includes("recruiter");
  const roleClass = managementOnly ? "admin" : isRecruiter ? "hr" : "user";
  const isCandidate = !managementOnly && !isRecruiter;
  const displayJobs = jdRows;
  const displayJd = selectedJd;
  const isCandidateDetail = isCandidate && Boolean(displayJd);

  const openCompareDialog = () => {
    setJdSource("selected");
    setJdInputText(buildTextFromUploadedJd(displayJd));
    if (!selectedCvId && cvRows[0]?.id) {
      setSelectedCvId(String(cvRows[0].id));
    }
    setCompareOpen(true);
  };

  const handleBackToJobList = () => {
    onBackToJobList?.();
  };

  const focusCompareSetup = () => {
    if (typeof document === "undefined") return;
    document.getElementById("compare-setup")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (isCandidate && !isCandidateDetail) {
    return (
      <div className="space-y-6">
        <header className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold text-[var(--color-text)]">Việc làm phù hợp với hồ sơ</h2>
            <StatusBadge status="active">{displayJobs.length} vị trí</StatusBadge>
          </div>
        </header>

        {displayJobs.length ? (
          <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {displayJobs.map((job) => (
              <button
                key={job.id}
                type="button"
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-md"
                onClick={() => onSelectJd?.(job.id)}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                      <Briefcase size={20} />
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Badge tone="primary">{job.postedAt || "Đang tuyển"}</Badge>
                      {job.level ? <Badge>{job.level}</Badge> : null}
                    </div>
                  </div>
                  <div>
                    <h3 className="line-clamp-1 text-base font-bold text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                      {job.title || job.fileName || `Vị trí #${job.id}`}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-[var(--color-text-muted)]">{job.company || "Doanh nghiệp"}</p>
                  </div>
                  {getJobListInfo(job) ? (
                    <p className="text-xs text-[var(--color-text-muted)]">{getJobListInfo(job)}</p>
                  ) : null}
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-3.5 text-xs font-semibold text-[var(--color-text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={13} className="text-[var(--color-primary)]" /> {job.location || "Linh hoạt"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <WalletCards size={13} className="text-[var(--color-primary)]" /> {job.salary || "Thỏa thuận"}
                  </span>
                </div>
              </button>
            ))}
          </section>
        ) : (
          <section className="section-card">
            <EmptyState
              title="Chưa có việc làm"
              description={publicJobsError || "Hiện chưa có vị trí đang mở tuyển để đối chiếu."}
              icon={Briefcase}
            />
          </section>
        )}
      </div>
    );
  }

  return (
    <div className={`role-workspace ${roleClass} ${isCandidateDetail ? "job-detail-page space-y-6" : "grid gap-6 lg:grid-cols-12"}`}>
      {!isCandidateDetail ? (
        <aside className="space-y-4 lg:col-span-4">
          <div className="section-card">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-base font-bold text-[var(--color-text)]">
                {isCandidate ? "Việc làm gợi ý" : "Danh sách JD"}
              </h3>
              <StatusBadge status={displayJobs.length ? "active" : "inactive"}>
                {displayJobs.length ? `${displayJobs.length} vị trí` : "Trống"}
              </StatusBadge>
            </div>

            {displayJobs.length ? (
              <div className="max-h-[600px] space-y-2.5 overflow-y-auto pr-1">
                {displayJobs.map((item) => {
                  const active = Number(item.id) === Number(selectedJd?.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectJd?.(item.id)}
                      className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)]"
                      }`}
                    >
                      <div className="mb-1 flex items-start justify-between gap-2">
                        <h4 className="line-clamp-1 text-sm font-bold text-[var(--color-text)]">
                          {item.title || item.fileName || `JD #${item.id}`}
                        </h4>
                        <Briefcase size={14} className="shrink-0 text-[var(--color-primary)]" />
                      </div>
                      <p className="mb-2.5 text-xs font-medium text-[var(--color-text-muted)]">
                        {item.company || "Doanh nghiệp"}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <Pill>{item.postedAt || "Mới"}</Pill>
                        {item.workType ? <Pill>{item.workType}</Pill> : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <EmptyState title="Chưa có JD" description="Tải JD lên để bắt đầu đối chiếu." icon={Briefcase} />
            )}
          </div>
        </aside>
      ) : null}

      <main className={isCandidateDetail ? "space-y-6" : "space-y-6 lg:col-span-8"}>
        <header className="rounded-3xl border border-[var(--color-primary-border)] bg-gradient-to-br from-[var(--color-primary-soft)] via-[var(--color-surface)] to-[var(--color-surface)] p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <StatusBadge status={managementOnly ? "active" : isRecruiter ? "reviewing" : "applied"}>
                  {managementOnly ? "Đối chiếu" : isRecruiter ? "Đánh giá JD" : "Vị trí tuyển dụng"}
                </StatusBadge>
              </div>
              <h2 className="text-2xl font-bold text-[var(--color-text)]">
                {displayJd?.title || (isCandidate ? "Việc làm phù hợp với hồ sơ" : "Đối chiếu CV & JD")}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)]">
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-[var(--color-text)]">
                  <Building2 size={13} className="text-[var(--color-primary)]" /> {displayJd?.company || "Doanh nghiệp"}
                </span>
                {displayJd?.location ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1">
                    <MapPin size={13} className="text-[var(--color-primary)]" /> {displayJd.location}
                  </span>
                ) : null}
                {displayJd?.salary ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1">
                    <WalletCards size={13} className="text-[var(--color-primary)]" /> {displayJd.salary}
                  </span>
                ) : null}
                {displayJd?.workType ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1">
                    <Clock3 size={13} className="text-[var(--color-primary)]" /> {displayJd.workType}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isCandidate ? (
                <Button variant="primary" onClick={focusCompareSetup} disabled={!hasCvs}>
                  <FileSearch size={15} /> Chấm điểm CV/JD
                </Button>
              ) : (
                <Button variant="primary" onClick={openCompareDialog} disabled={!hasCvs}>
                  <FileSearch size={15} /> Chọn CV đối chiếu
                </Button>
              )}
              {showBack ? (
                <Button variant="outline" size="sm" onClick={onBack}>
                  <ArrowLeft size={16} />
                </Button>
              ) : null}
            </div>
          </div>
        </header>

        {isCandidate && (displayJd?.description || displayJd?.requirements || displayJd?.benefits) ? (
          <section className="grid gap-4">
            {displayJd?.description ? (
              <div className="section-card">
                <h4 className="mb-2 text-sm font-bold text-[var(--color-text)]">Mô tả công việc</h4>
                <p className="whitespace-pre-line text-sm leading-7 text-[var(--color-text-muted)]">
                  {displayJd.description}
                </p>
              </div>
            ) : null}
            {displayJd?.requirements ? (
              <div className="section-card">
                <h4 className="mb-2 text-sm font-bold text-[var(--color-text)]">Yêu cầu ứng viên</h4>
                <p className="whitespace-pre-line text-sm leading-7 text-[var(--color-text-muted)]">
                  {displayJd.requirements}
                </p>
              </div>
            ) : null}
            {displayJd?.benefits ? (
              <div className="section-card">
                <h4 className="mb-2 text-sm font-bold text-[var(--color-text)]">Quyền lợi</h4>
                <p className="whitespace-pre-line text-sm leading-7 text-[var(--color-text-muted)]">
                  {displayJd.benefits}
                </p>
              </div>
            ) : null}
          </section>
        ) : null}

        {isCandidate ? (
          <section id="compare-setup" className="section-card space-y-4">
            <h3 className="text-base font-bold text-[var(--color-text)]">Chọn hồ sơ CV để đối chiếu</h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {cvRows.map((cv) => {
                const active = String(selectedCvId) === String(cv.id);
                return (
                  <button
                    key={cv.id}
                    type="button"
                    onClick={() => setSelectedCvId(String(cv.id))}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition ${
                      active
                        ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                        : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary-border)]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText size={17} className="shrink-0 text-[var(--color-primary)]" />
                      <span className="truncate text-sm font-bold text-[var(--color-text)]">{cv.name}</span>
                    </div>
                    {active ? <CheckCircle2 size={16} className="shrink-0 text-[var(--color-primary)]" /> : null}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end">
              <Button variant="primary" disabled={!selectedCvId || compareState === "loading"} onClick={handleCompare}>
                <Sparkles size={15} /> Chấm điểm độ phù hợp
              </Button>
            </div>
          </section>
        ) : null}

        <section className="section-card">
          <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
            <ScoreCircle score={compareResult?.total} active={compareState === "done" && Boolean(compareResult)} />

            <div className="min-w-0 flex-1 space-y-4">
              {compareError ? (
                <FeedbackBanner
                  tone="error"
                  title="Chấm điểm chưa thành công"
                  message={compareError}
                  onDismiss={() => setCompareError("")}
                />
              ) : null}

              {compareState === "idle" ? (
                <div className="space-y-3 py-2 text-center md:text-left">
                  <h3 className="text-base font-bold text-[var(--color-text)]">Kết quả đối chiếu AI</h3>
                  <Button
                    variant="primary"
                    onClick={isCandidate ? focusCompareSetup : openCompareDialog}
                    disabled={!hasCvs}
                  >
                    <FileSearch size={15} /> {isCandidate ? "Chọn CV để chấm điểm" : "Bắt đầu so sánh CV/JD"}
                  </Button>
                </div>
              ) : null}

              {compareState === "done" && compareResult ? (
                <div className="space-y-4">
                  <div className="grid gap-3 md:grid-cols-3">
                    <ProgressLine label="Phù hợp nội dung" value={compareResult.semanticScore} />
                    <ProgressLine label="Kỹ năng chuyên môn" value={compareResult.skillScore} />
                    <ProgressLine label="Kinh nghiệm thực tế" value={compareResult.experienceScore} />
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] px-3.5 py-2 text-xs font-bold text-[var(--color-text)]">
                    <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" />
                    Khuyến nghị: {compareResult.recommendation}
                  </div>

                  {compareResult.evaluation ? (
                    <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">{compareResult.evaluation}</p>
                  ) : null}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                      <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[var(--color-success)]">
                        <CheckCircle2 size={14} /> Kỹ năng đáp ứng
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {(compareResult.met.length ? compareResult.met : ["Chưa ghi nhận"]).map((item) => (
                          <span
                            key={item}
                            className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-[var(--color-success)]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-3.5">
                      <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[var(--color-warning)]">
                        <AlertCircle size={14} /> Cần bổ sung
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {(compareResult.missing.length ? compareResult.missing : ["Không có"]).map((item) => (
                          <span
                            key={item}
                            className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-[var(--color-warning)]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {!managementOnly ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="section-card flex items-center justify-between gap-3">
              <strong className="text-sm font-bold text-[var(--color-text)]">
                {isCandidate ? "Mô phỏng phỏng vấn vị trí này" : "Phỏng vấn trực tiếp"}
              </strong>
              <Button
                variant="primary"
                disabled={compareState !== "done"}
                onClick={() => onStartInterview?.({ cvId: compareResult?.cvId })}
              >
                <Play size={14} /> Bắt đầu
              </Button>
            </div>
            <div className="section-card flex items-center justify-between gap-3">
              <strong className="text-sm font-bold text-[var(--color-text)]">Luyện tập với AI</strong>
              <Button variant="outline" onClick={onStartPractice}>
                <Play size={14} /> Luyện tập ngay
              </Button>
            </div>
          </div>
        ) : null}
      </main>

      {compareOpen ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-[var(--color-text)]">Đối chiếu hồ sơ CV & JD</h3>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                aria-label="Đóng"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid gap-4">
              <label className="grid gap-1.5 text-sm font-bold text-[var(--color-text)]">
                <span>Hồ sơ CV</span>
                <select
                  className="ds-input px-3"
                  value={selectedCvId}
                  onChange={(event) => setSelectedCvId(event.target.value)}
                >
                  <option value="">Chọn CV</option>
                  {cvRows.map((cv) => (
                    <option key={cv.id} value={cv.id}>
                      {cv.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-sm font-bold text-[var(--color-text)]">
                <span>Nguồn JD</span>
                <select
                  className="ds-input px-3"
                  value={jdSource}
                  onChange={(event) => setJdSource(event.target.value)}
                >
                  <option value="selected">{isCandidate ? "Vị trí đang chọn" : "JD đang chọn"}</option>
                  {jdRows.map((jd) => (
                    <option key={jd.id} value={`uploaded:${jd.id}`}>
                      {jd.title || jd.fileName || `JD #${jd.id}`}
                    </option>
                  ))}
                  <option value="manual">{isCandidate ? "Nhập mô tả việc làm" : "Nhập tay JD"}</option>
                </select>
              </label>

              {isManualJdInput ? (
                <textarea
                  rows={8}
                  className="ds-input min-h-40 p-3 text-sm"
                  value={jdInputText}
                  onChange={(event) => setJdInputText(event.target.value)}
                  placeholder="Nhập nội dung mô tả công việc để đối chiếu..."
                />
              ) : (
                <div className="max-h-48 overflow-y-auto whitespace-pre-line rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
                  {jdInputText || "Chưa có nội dung JD."}
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setCompareOpen(false)}>
                Hủy
              </Button>
              <Button
                variant="primary"
                disabled={!selectedCvId || compareState === "loading"}
                onClick={handleCompare}
              >
                <Sparkles size={15} /> Chấm điểm ngay
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <LoadingModal isOpen={compareState === "loading"} />
    </div>
  );
}
