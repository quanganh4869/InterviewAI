import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Globe2,
  Layers,
  MapPin,
  Play,
  Sparkles,
  Target,
} from "lucide-react";
import { MainLayout } from "../../../components/layout";
import { Button, FeedbackBanner } from "../../../components/ui";
import { createInterviewSession, fetchJobPostingDetail, fetchMyDocuments } from "../../../api";

const FOCUS_OPTIONS = [
  { id: "General interview", label: "Tổng quan & Phù hợp", icon: Sparkles },
  { id: "Technical deep-dive", label: "Chuyên môn kỹ thuật", icon: Layers },
  { id: "Behavioral & STAR", label: "Tình huống thực tế", icon: Target },
  { id: "Problem solving", label: "Giải quyết vấn đề", icon: Briefcase },
];

const LANGUAGE_OPTIONS = [
  { id: "vi", label: "Tiếng Việt" },
  { id: "en", label: "Tiếng Anh" },
];

const ROUND_FLOW = ["Mở đầu", "Chuyên môn", "Tình huống", "Tổng kết"];

export default function PracticeStartPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const routeCvDocumentId = searchParams.get("cvDocumentId") || "";
  const routeJobPostingId = searchParams.get("jobPostingId") || "";
  const routeTargetRole = searchParams.get("targetRole") || "";
  const routeFocus = searchParams.get("focus") || "";

  const [form, setForm] = useState({
    cv_document_id: routeCvDocumentId,
    target_role: routeTargetRole,
    focus: routeFocus || "General interview",
    language: "vi",
  });
  const [cvDocuments, setCvDocuments] = useState([]);
  const [linkedJob, setLinkedJob] = useState(null);
  const [isLoadingCvs, setIsLoadingCvs] = useState(true);
  const [isLoadingJob, setIsLoadingJob] = useState(Boolean(routeJobPostingId));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!routeJobPostingId) {
      navigate("/viec-lam", { replace: true });
    }
  }, [navigate, routeJobPostingId]);

  useEffect(() => {
    let mounted = true;
    fetchMyDocuments({ documentType: "cv" })
      .then((items) => {
        if (!mounted) return;
        const cvs = Array.isArray(items) ? items : [];
        setCvDocuments(cvs);
        setForm((current) => {
          if (current.cv_document_id) {
            const selected = cvs.find((item) => String(item.id) === String(current.cv_document_id));
            if (!selected && cvs[0]) {
              return { ...current, cv_document_id: String(cvs[0].id) };
            }
            return current;
          }
          if (!cvs[0]) return current;
          return { ...current, cv_document_id: String(cvs[0].id) };
        });
      })
      .catch((err) => setError(err?.message || "Không thể tải danh sách CV."))
      .finally(() => mounted && setIsLoadingCvs(false));
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!routeJobPostingId) return undefined;

    let mounted = true;
    setIsLoadingJob(true);
    fetchJobPostingDetail({ postingId: routeJobPostingId })
      .then((job) => {
        if (!mounted) return;
        setLinkedJob(job || null);
        setForm((current) => ({
          ...current,
          target_role: current.target_role || job?.title || "",
        }));
      })
      .catch(() => {
        if (!mounted) return;
        setLinkedJob(null);
      })
      .finally(() => mounted && setIsLoadingJob(false));

    return () => {
      mounted = false;
    };
  }, [routeJobPostingId]);

  const start = async (event) => {
    event.preventDefault();
    if (!form.cv_document_id) {
      setError("Vui lòng chọn CV trước khi bắt đầu.");
      return;
    }
    if (!routeJobPostingId || !linkedJob) {
      setError("Vui lòng chọn vị trí tuyển dụng trước khi bắt đầu.");
      return;
    }
    setIsSubmitting(true);
    setError("");
    try {
      const practiceConfig = {
        target_role: linkedJob?.title || form.target_role,
        focus: form.focus,
        language: form.language,
      };
      const session = await createInterviewSession({
        sessionType: "practice",
        cvDocumentId: form.cv_document_id,
        jobPostingId: routeJobPostingId || undefined,
        practiceConfig,
      });
      navigate(`/luyen-tap/${session.id}/phong`);
    } catch (err) {
      setError(err?.message || "Không thể tạo phiên luyện tập.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const jobSkills = Array.isArray(linkedJob?.required_skills)
    ? linkedJob.required_skills.slice(0, 6)
    : Array.isArray(linkedJob?.skills)
      ? linkedJob.skills.slice(0, 6)
      : [];

  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">
            Thiết lập phỏng vấn AI
          </h1>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] px-3.5 py-1.5 text-xs font-bold text-[var(--color-primary)]">
            <Sparkles size={14} /> Phòng luyện tập trực tiếp
          </span>
        </div>

        {error ? (
          <FeedbackBanner
            tone="error"
            title="Chưa thể khởi tạo phiên phỏng vấn"
            message={error}
            onDismiss={() => setError("")}
          />
        ) : null}

        <form onSubmit={start} className="grid items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <section className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-[var(--color-text)]">Chọn hồ sơ CV</h2>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/dashboard?screen=profileCv")}
                >
                  <FileText size={14} /> Quản lý CV
                </Button>
              </div>

              {isLoadingCvs ? (
                <div className="space-y-3">
                  <div className="h-16 animate-pulse rounded-2xl bg-[var(--color-surface-muted)]" />
                  <div className="h-16 animate-pulse rounded-2xl bg-[var(--color-surface-muted)]" />
                </div>
              ) : cvDocuments.length === 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <span className="text-sm font-semibold text-[var(--color-warning)]">
                    Chưa có hồ sơ CV trên hệ thống
                  </span>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => navigate("/dashboard?screen=profileCv")}
                  >
                    <FileText size={14} /> Tải CV lên ngay
                  </Button>
                </div>
              ) : (
                <div className="grid gap-3">
                  {cvDocuments.map((cv) => {
                    const isSelected = String(form.cv_document_id) === String(cv.id);
                    return (
                      <button
                        key={cv.id}
                        type="button"
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            cv_document_id: String(cv.id),
                            target_role: current.target_role || cv?.metadata_json?.target_role || "",
                          }))
                        }
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition ${
                          isSelected
                            ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] shadow-xs"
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
                          <span className="truncate text-sm font-bold text-[var(--color-text)]">
                            {cv.file_name}
                          </span>
                        </div>
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                            isSelected
                              ? "bg-[var(--color-primary)] text-white"
                              : "border border-[var(--color-border)] bg-[var(--color-surface)] text-transparent"
                          }`}
                        >
                          <CheckCircle2 size={15} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-[var(--color-text)]">Trọng tâm phỏng vấn</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {FOCUS_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const active = form.focus === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setForm((current) => ({ ...current, focus: option.id }))}
                      className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition ${
                        active
                          ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-primary-border)]"
                      }`}
                    >
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                          active
                            ? "bg-[var(--color-primary)] text-white"
                            : "bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]"
                        }`}
                      >
                        <Icon size={17} />
                      </span>
                      <span className="text-sm font-bold">{option.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-5">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                  <Globe2 size={16} className="text-[var(--color-primary)]" /> Ngôn ngữ phỏng vấn
                </span>
                <div className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1">
                  {LANGUAGE_OPTIONS.map((lang) => {
                    const active = form.language === lang.id;
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => setForm((current) => ({ ...current, language: lang.id }))}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? "bg-[var(--color-primary)] text-white shadow-xs"
                            : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                        }`}
                      >
                        {lang.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          <aside className="flex flex-col gap-6 lg:col-span-5">
            <section className="rounded-3xl border border-[var(--color-primary-border)] bg-gradient-to-br from-[var(--color-primary-soft)] via-[var(--color-surface)] to-[var(--color-surface)] p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3.5">
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--color-primary)] text-white shadow-sm">
                    <Briefcase size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-bold leading-snug text-[var(--color-text)]">
                      {isLoadingJob ? "Đang tải vị trí..." : linkedJob?.title || form.target_role || "Chưa chọn vị trí"}
                    </h2>
                    {linkedJob?.company_name ? (
                      <div className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text-muted)]">
                        <Building2 size={14} />
                        <span className="truncate">{linkedJob.company_name}</span>
                      </div>
                    ) : null}
                  </div>
                </div>
                <img
                  src="/illustrations/interview-practice-3d.jpg"
                  alt="Luyện phỏng vấn 3D"
                  className="h-16 w-16 shrink-0 rounded-2xl border border-[var(--color-primary-border)] object-cover shadow-xs"
                />
              </div>

              {linkedJob ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {linkedJob.location ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-text)]">
                      <MapPin size={12} className="text-[var(--color-primary)]" /> {linkedJob.location}
                    </span>
                  ) : null}
                  {linkedJob.level ? (
                    <span className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-text)]">
                      {linkedJob.level}
                    </span>
                  ) : null}
                  {linkedJob.work_type ? (
                    <span className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-text)]">
                      {linkedJob.work_type}
                    </span>
                  ) : null}
                </div>
              ) : null}

              {jobSkills.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--color-border)] pt-4">
                  {jobSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-[var(--color-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)] ring-1 ring-[var(--color-primary-border)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : null}
            </section>

            <section className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-[var(--color-text)]">Cấu trúc phiên phỏng vấn</h3>
              <div className="grid grid-cols-2 gap-2.5">
                {ROUND_FLOW.map((stepName, index) => (
                  <div
                    key={stepName}
                    className="flex items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-2.5"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary)]">
                      {index + 1}
                    </span>
                    <span className="text-xs font-bold text-[var(--color-text)]">{stepName}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full justify-center"
                  isLoading={isSubmitting}
                  disabled={isLoadingCvs || isLoadingJob || cvDocuments.length === 0}
                >
                  <Play size={17} /> Bắt đầu phỏng vấn ngay
                </Button>
              </div>
            </section>
          </aside>
        </form>
      </div>
    </MainLayout>
  );
}
