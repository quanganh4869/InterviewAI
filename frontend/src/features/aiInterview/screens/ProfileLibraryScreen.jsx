import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Briefcase,
  Building2,
  FileText,
  ImagePlus,
  Pencil,
  Plus,
  Send,
  Trash2,
  UploadCloud,
  User,
  X,
} from "lucide-react";
import { Button, EmptyState, Input, Select, Textarea } from "../../../components/ui";

const INITIAL_JD_FORM = {
  title: "",
  company: "",
  companyWebsiteUrl: "",
  location: "",
  salary: "",
  workType: "",
  experience: "",
  level: "",
  deadline: "",
  description: "",
  requirements: "",
  benefits: "",
};

const MODAL_TABS = ["Vị trí & Công ty", "Nội dung JD", "Xác nhận"];
const SALARY_OPTIONS = ["Thỏa thuận", "Dưới 8M VND", "8-12M VND", "12-18M VND", "18-25M VND", "25-35M VND", "35-50M VND", "Trên 50M VND"];
const EXPERIENCE_OPTIONS = ["Không yêu cầu", "Dưới 6 tháng", "6 tháng - 1 năm", "1-2 năm", "2-3 năm", "3-5 năm", "5-7 năm", "Trên 7 năm"];
const WORK_TYPE_OPTIONS = ["Full-time", "Part-time", "Internship", "Contract", "Remote", "Hybrid", "Onsite"];
const CANDIDATE_LEVEL_OPTIONS = ["Intern", "Fresher", "Junior", "Middle", "Senior", "Lead", "Manager", "Director"];

function buildJdSummary(form) {
  return [
    form.companyWebsiteUrl ? `Company website: ${form.companyWebsiteUrl}` : "",
    form.location ? `Location: ${form.location}` : "",
    form.salary ? `Salary: ${form.salary}` : "",
    form.workType ? `Work type: ${form.workType}` : "",
    form.experience ? `Experience: ${form.experience}` : "",
    form.level ? `Candidate level: ${form.level}` : "",
    form.deadline ? `Deadline: ${form.deadline}` : "",
    "",
    "Job description:",
    form.description,
    "",
    "Requirements:",
    form.requirements,
    "",
    "Benefits:",
    form.benefits,
  ]
    .filter((line, index, arr) => line || arr[index - 1])
    .join("\n")
    .trim();
}

function createJdTextFile(form) {
  const content = [`Job title: ${form.title}`, `Company: ${form.company}`, buildJdSummary(form)].join("\n\n");
  const safeName = `${form.title || "JD"}-${form.company || "company"}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return new File([content], `${safeName || "jd"}.txt`, { type: "text/plain" });
}

export function ProfileLibraryScreen({
  userRole = "",
  extraCvRows = [],
  extraJdRows = [],
  onUploadCv,
  onCreateJd,
  onOpenCvDetail,
  onOpenCustomJdDetail,
  onEditCv,
  onEditJd,
  onDeleteCv,
  onDeleteJd,
  onPublishJd,
  publishingJdId,
}) {
  const [jdForm, setJdForm] = useState(INITIAL_JD_FORM);
  const [logoPreview, setLogoPreview] = useState("");
  const [isSubmittingJd, setIsSubmittingJd] = useState(false);
  const [isJdModalOpen, setIsJdModalOpen] = useState(false);
  const [jdStep, setJdStep] = useState(0);
  const [isDraggingCv, setIsDraggingCv] = useState(false);

  const normalizedRole = String(userRole || "").toLowerCase();
  const isAdmin = normalizedRole.includes("admin");
  const isRecruiter = normalizedRole.includes("hr") || normalizedRole.includes("recruiter");
  const isCandidate = !isRecruiter && !isAdmin;
  const canManageCv = isCandidate || isAdmin;
  const canManageJd = isRecruiter || isAdmin;

  const handleCvFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) onUploadCv?.(file);
    event.target.value = "";
  };

  const handleCvDrop = (event) => {
    event.preventDefault();
    setIsDraggingCv(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) onUploadCv?.(file);
  };

  const handleJdFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) onCreateJd?.(file);
    event.target.value = "";
  };

  const updateJdForm = (field, value) => {
    setJdForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setLogoPreview(URL.createObjectURL(file));
    event.target.value = "";
  };

  const canSubmitJdForm = useMemo(
    () =>
      Boolean(
        jdForm.title.trim() &&
          jdForm.company.trim() &&
          jdForm.description.trim() &&
          jdForm.requirements.trim(),
      ),
    [jdForm],
  );

  const openJdModal = () => {
    setJdStep(0);
    setIsJdModalOpen(true);
  };

  const resetJdForm = () => {
    setJdForm(INITIAL_JD_FORM);
    setLogoPreview("");
    setJdStep(0);
  };

  const handleSubmitJdForm = async (event) => {
    event.preventDefault();
    if (!canSubmitJdForm) return;
    setIsSubmittingJd(true);
    const success = await onCreateJd?.({
      file: createJdTextFile(jdForm),
      title: jdForm.title.trim(),
      company: jdForm.company.trim(),
      summary: buildJdSummary(jdForm),
    });
    setIsSubmittingJd(false);
    if (success !== false) {
      resetJdForm();
      setIsJdModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      {canManageCv ? (
        <section className="space-y-5">
          {/* Interactive Upload Dropzone Banner */}
          <input
            type="file"
            id="cv-upload-input"
            className="hidden"
            accept=".pdf,.doc,.docx"
            onChange={handleCvFileChange}
          />
          <div
            onClick={() => document.getElementById("cv-upload-input")?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingCv(true);
            }}
            onDragLeave={() => setIsDraggingCv(false)}
            onDrop={handleCvDrop}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                document.getElementById("cv-upload-input")?.click();
              }
            }}
            className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-dashed p-6 transition-all cursor-pointer ${
              isDraggingCv
                ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                : "border-[var(--color-primary-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-soft)]/50"
            }`}
          >
            <div className="flex items-center gap-4">
              <img
                src="/illustrations/empty-library-3d.jpg"
                alt="Thư viện CV 3D"
                className="h-14 w-14 shrink-0 rounded-2xl border border-[var(--color-primary-border)] object-cover shadow-xs"
              />
              <div>
                <h2 className="text-base font-bold text-[var(--color-text)]">
                  Tải hồ sơ CV mới lên hệ thống
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[var(--color-text-muted)]">
                  PDF, DOC hoặc DOCX · Nhấn chọn tệp hoặc kéo thả trực tiếp
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                document.getElementById("cv-upload-input")?.click();
              }}
            >
              <Plus size={15} /> Chọn tệp CV
            </Button>
          </div>

          {/* CV Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--color-text)]">
                Hồ sơ đã lưu ({extraCvRows.length})
              </h3>
            </div>
            {extraCvRows.length ? (
              <div className="grid items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
                {extraCvRows.map((cv) => (
                  <DocumentCard
                    key={cv.id}
                    icon={User}
                    title={cv.name}
                    subtitle={cv.role && cv.role !== "N/A" ? cv.role : "Hồ sơ ứng viên"}
                    meta={cv.updatedAt}
                    onOpen={() => onOpenCvDetail?.(cv.id, cv)}
                    onEdit={isAdmin ? () => onEditCv?.(cv) : null}
                    onDelete={() => onDeleteCv?.(cv.id)}
                  />
                ))}
              </div>
            ) : (
              <EmptyState title="Chưa có hồ sơ CV nào" icon={FileText} />
            )}
          </div>
        </section>
      ) : null}

      {canManageJd ? (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs">
            <div className="flex items-center gap-3.5">
              <img
                src="/illustrations/hr-recruiter-3d.jpg"
                alt="Kho vị trí tuyển dụng 3D"
                className="h-12 w-12 shrink-0 rounded-2xl border border-[var(--color-border)] object-cover shadow-xs"
              />
              <div>
                <h2 className="text-base font-bold text-[var(--color-text)]">
                  Kho vị trí tuyển dụng ({extraJdRows.length})
                </h2>
              </div>
            </div>

            {isRecruiter ? (
              <Button variant="primary" onClick={openJdModal}>
                <Plus size={16} /> Tạo JD mới
              </Button>
            ) : (
              <>
                <input
                  type="file"
                  id="jd-upload-input"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleJdFileChange}
                />
                <Button
                  variant="primary"
                  onClick={() => document.getElementById("jd-upload-input")?.click()}
                >
                  <Plus size={16} /> Tải JD lên
                </Button>
              </>
            )}
          </div>

          {extraJdRows.length ? (
            <div className="grid items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
              {extraJdRows.map((jd) => (
                <DocumentCard
                  key={jd.id}
                  icon={Briefcase}
                  title={jd.title}
                  subtitle={jd.company && jd.company !== "N/A" ? jd.company : "Doanh nghiệp"}
                  meta={jd.postedAt}
                  imageUrl={jd.logoUrl}
                  onOpen={() => onOpenCustomJdDetail?.(jd.id)}
                  onEdit={isAdmin || isRecruiter ? () => onEditJd?.(jd) : null}
                  onDelete={() => onDeleteJd?.(jd.id)}
                  onPublish={isAdmin || isRecruiter ? () => onPublishJd?.(jd) : null}
                  isPublishing={publishingJdId === jd.id}
                />
              ))}
            </div>
          ) : (
            <EmptyState title="Chưa có mô tả công việc (JD)" icon={Briefcase} />
          )}
        </section>
      ) : null}

      {isJdModalOpen ? (
        <ModernJdModal
          form={jdForm}
          step={jdStep}
          logoPreview={logoPreview}
          canSubmit={canSubmitJdForm}
          isSubmitting={isSubmittingJd}
          onChange={updateJdForm}
          onLogoFileChange={handleLogoFileChange}
          onStepChange={setJdStep}
          onClose={() => setIsJdModalOpen(false)}
          onReset={resetJdForm}
          onSubmit={handleSubmitJdForm}
        />
      ) : null}
    </div>
  );
}

function ModernJdModal({
  form,
  step,
  logoPreview,
  canSubmit,
  isSubmitting,
  onChange,
  onLogoFileChange,
  onStepChange,
  onClose,
  onReset,
  onSubmit,
}) {
  const modal = (
    <div
      className="fixed inset-0 z-[150] grid place-items-center bg-slate-900/40 p-4 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl my-6"
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <h3 className="text-lg font-bold text-[var(--color-text)]">Tạo mô tả công việc (JD)</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modern Step Pills */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[var(--color-surface-muted)] p-1">
          {MODAL_TABS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => onStepChange(idx)}
              className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                step === idx
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-4">
          {step === 0 && (
            <>
              <div className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5">
                <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo" className="h-full w-full object-cover" />
                  ) : (
                    <Building2 size={24} />
                  )}
                </div>
                <div className="flex-1">
                  <input
                    id="company-logo-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onLogoFileChange}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById("company-logo-input")?.click()}
                  >
                    <ImagePlus size={14} /> Tải logo doanh nghiệp
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Tên vị trí *"
                  value={form.title}
                  onChange={(e) => onChange("title", e.target.value)}
                  placeholder="VD: Frontend Developer"
                  required
                />
                <Input
                  label="Tên công ty *"
                  value={form.company}
                  onChange={(e) => onChange("company", e.target.value)}
                  placeholder="VD: Nova Studio"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Địa điểm"
                  value={form.location}
                  onChange={(e) => onChange("location", e.target.value)}
                  placeholder="Hà Nội / TP.HCM / Hybrid"
                />
                <Select
                  label="Mức lương"
                  value={form.salary}
                  onChange={(e) => onChange("salary", e.target.value)}
                >
                  <option value="">Chọn mức lương</option>
                  {SALARY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Select
                  label="Hình thức"
                  value={form.workType}
                  onChange={(e) => onChange("workType", e.target.value)}
                >
                  <option value="">Chọn hình thức</option>
                  {WORK_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
                <Select
                  label="Kinh nghiệm"
                  value={form.experience}
                  onChange={(e) => onChange("experience", e.target.value)}
                >
                  <option value="">Chọn kinh nghiệm</option>
                  {EXPERIENCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
                <Select
                  label="Cấp bậc"
                  value={form.level}
                  onChange={(e) => onChange("level", e.target.value)}
                >
                  <option value="">Chọn cấp bậc</option>
                  {CANDIDATE_LEVEL_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Website công ty"
                  value={form.companyWebsiteUrl}
                  onChange={(e) => onChange("companyWebsiteUrl", e.target.value)}
                  placeholder="https://..."
                />
                <Input
                  label="Hạn ứng tuyển"
                  type="date"
                  value={form.deadline}
                  onChange={(e) => onChange("deadline", e.target.value)}
                />
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <Textarea
                label="Mô tả công việc *"
                value={form.description}
                onChange={(e) => onChange("description", e.target.value)}
                rows={4}
                placeholder="Trách nhiệm chính, sản phẩm, đội ngũ..."
                required
              />
              <Textarea
                label="Yêu cầu ứng viên *"
                value={form.requirements}
                onChange={(e) => onChange("requirements", e.target.value)}
                rows={4}
                placeholder="Kỹ năng chuyên môn, kinh nghiệm, công cụ..."
                required
              />
              <Textarea
                label="Quyền lợi"
                value={form.benefits}
                onChange={(e) => onChange("benefits", e.target.value)}
                rows={3}
                placeholder="Chế độ đãi ngộ, thưởng, bảo hiểm..."
              />
            </>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo" className="h-full w-full object-cover" />
                  ) : (
                    <Building2 size={22} />
                  )}
                </div>
                <div>
                  <h4 className="text-base font-bold text-[var(--color-text)]">
                    {form.title || "Chưa nhập tên vị trí"}
                  </h4>
                  <p className="text-xs font-medium text-[var(--color-text-muted)]">
                    {form.company || "Chưa nhập tên công ty"}
                  </p>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
                {[
                  ["Địa điểm", form.location || "Chưa cập nhật"],
                  ["Mức lương", form.salary || "Thỏa thuận"],
                  ["Hình thức", form.workType || "Full-time"],
                  ["Kinh nghiệm", form.experience || "Không yêu cầu"],
                  ["Cấp bậc", form.level || "Chưa cập nhật"],
                  ["Hạn nộp", form.deadline || "Chưa cập nhật"],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-2"
                  >
                    <span className="text-[var(--color-text-muted)]">{label}</span>
                    <strong className="font-semibold text-[var(--color-text)]">{val}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
          <Button variant="ghost" size="sm" onClick={onReset}>
            Đặt lại
          </Button>
          <div className="flex items-center gap-2">
            {step < 2 ? (
              <Button variant="primary" size="sm" onClick={() => onStepChange(step + 1)}>
                Tiếp theo
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!canSubmit}
                isLoading={isSubmitting}
              >
                <Plus size={15} /> Tạo JD
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );

  if (typeof document === "undefined") return modal;
  return createPortal(modal, document.body);
}

function DocumentCard({
  icon: Icon,
  title,
  subtitle,
  meta,
  imageUrl,
  onOpen,
  onEdit,
  onDelete,
  onPublish,
  isPublishing,
}) {
  return (
    <div
      className="group relative flex h-full min-h-[146px] flex-col justify-between cursor-pointer rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-md"
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onOpen?.();
      }}
    >
      <div className="mb-4 flex items-start gap-3.5">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl"
          style={{
            background: "var(--color-primary-soft)",
            color: "var(--color-primary)",
          }}
        >
          {imageUrl ? <img src={imageUrl} alt="" className="h-full w-full object-cover" /> : <Icon size={20} />}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="truncate text-sm font-bold text-[var(--color-text)] group-hover:text-[var(--color-primary)] transition-colors" title={title}>
            {title || "Chưa có tiêu đề"}
          </h4>
          <p className="mt-0.5 truncate text-xs font-medium text-[var(--color-text-muted)]">
            {subtitle || "—"}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3.5 text-xs text-[var(--color-text-muted)]">
        <span className="truncate">{meta && meta !== "N/A" ? meta : ""}</span>
        <div className="flex items-center gap-1">
          {onPublish ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onPublish();
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-primary)] px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50 cursor-pointer"
              disabled={isPublishing}
            >
              <Send size={12} />
              {isPublishing ? "..." : "Đăng tin"}
            </button>
          ) : null}
          {onEdit ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onEdit();
              }}
              className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-primary)] cursor-pointer"
              title="Chỉnh sửa"
              aria-label="Chỉnh sửa"
            >
              <Pencil size={15} />
            </button>
          ) : null}
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onDelete?.();
            }}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition hover:bg-red-500/10 hover:text-[var(--color-danger)] cursor-pointer"
            title="Xóa"
            aria-label="Xóa"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
