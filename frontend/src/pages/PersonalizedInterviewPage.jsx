import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  BriefcaseBusiness,
  Check,
  ChevronRight,
  FileText,
  Layers,
  Lock,
  Mic,
  Search,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, FeedbackBanner } from "../components/ui";
import {
  EXPERIENCE_LEVELS,
  INDUSTRIES,
  INTERVIEW_FOCUS_AREAS,
  INTERVIEW_PRESETS,
  findIndustryByRoleTitle,
  searchIndustriesAndRoles,
} from "../data/industryTaxonomy";
import { buildInterviewContextSnapshot } from "../utils/personalizationEngine";
import { createInterviewSession, fetchMyDocuments } from "../api";

const STEPS = [
  { id: 1, title: "Công việc" },
  { id: 2, title: "Thông tin hồ sơ" },
  { id: 3, title: "Cấp độ" },
  { id: 4, title: "Trọng tâm" },
  { id: 5, title: "Trải nghiệm" },
  { id: 6, title: "Xác nhận" },
];

export default function PersonalizedInterviewPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") || "";

  const [step, setStep] = useState(initialRole ? 2 : 1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustryId, setSelectedIndustryId] = useState(() =>
    initialRole ? findIndustryByRoleTitle(initialRole).id : INDUSTRIES[0].id
  );
  const [roleTitle, setRoleTitle] = useState(initialRole);
  const [customRoleInput, setCustomRoleInput] = useState("");

  // Step 2: Data sources (CV optional — supports no-CV practice)
  const [cvDocuments, setCvDocuments] = useState([]);
  const [selectedCvId, setSelectedCvId] = useState("");
  const [manualSkills, setManualSkills] = useState("");
  const [manualExperience, setManualExperience] = useState("");
  const [customJdText, setCustomJdText] = useState("");

  // Step 3-5
  const [experienceLevel, setExperienceLevel] = useState("junior");
  const [focusAreas, setFocusAreas] = useState(["comprehensive"]);
  const [presetId, setPresetId] = useState("standard");
  const [language, setLanguage] = useState("vi");
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Submission guard (prevent double click)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submitLockRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    fetchMyDocuments({ documentType: "cv" })
      .then((res) => {
        if (!mounted) return;
        const list = Array.isArray(res) ? res : res?.items || [];
        setCvDocuments(list);
        if (list[0]?.id) setSelectedCvId(String(list[0].id));
      })
      .catch(() => {
        if (mounted) setCvDocuments([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredIndustries = useMemo(
    () => searchIndustriesAndRoles(searchQuery),
    [searchQuery]
  );

  const activeIndustry = useMemo(
    () =>
      INDUSTRIES.find((i) => i.id === selectedIndustryId) ||
      filteredIndustries[0] ||
      INDUSTRIES[0],
    [selectedIndustryId, filteredIndustries]
  );

  const selectedCv = useMemo(
    () => cvDocuments.find((c) => String(c.id) === String(selectedCvId)) || null,
    [cvDocuments, selectedCvId]
  );

  const availableFocuses = useMemo(
    () =>
      INTERVIEW_FOCUS_AREAS.filter(
        (f) => f.universal || (Array.isArray(f.levels) && f.levels.includes(experienceLevel))
      ),
    [experienceLevel]
  );

  const selectedPreset = useMemo(
    () => INTERVIEW_PRESETS.find((p) => p.id === presetId) || INTERVIEW_PRESETS[1],
    [presetId]
  );

  const contextSnapshot = useMemo(() => {
    const parsedSkills = manualSkills
      .split(/[,;\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
    return buildInterviewContextSnapshot({
      industryId: activeIndustry?.id,
      roleTitle: roleTitle || customRoleInput,
      experienceLevel,
      focusAreas,
      cvFileName: selectedCv?.file_name || selectedCv?.name || "",
      cvSummary: manualExperience,
      profileSkills: parsedSkills,
      customJdText,
      presetId,
      language,
    });
  }, [
    activeIndustry,
    roleTitle,
    customRoleInput,
    experienceLevel,
    focusAreas,
    selectedCv,
    manualExperience,
    manualSkills,
    customJdText,
    presetId,
    language,
  ]);

  const selectRole = (industryId, title) => {
    setSelectedIndustryId(industryId);
    setRoleTitle(title);
    setError("");
    setStep(2);
  };

  const applyCustomRole = () => {
    const cleaned = customRoleInput.trim();
    if (!cleaned) {
      setError("Vui lòng nhập tên công việc bạn muốn luyện phỏng vấn.");
      return;
    }
    const inferred = findIndustryByRoleTitle(cleaned);
    setSelectedIndustryId(inferred.id);
    setRoleTitle(cleaned);
    setError("");
    setStep(2);
  };

  const toggleFocus = (id) => {
    setFocusAreas((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((item) => item !== id);
        return next.length ? next : ["comprehensive"];
      }
      return [...prev.filter((item) => item !== "comprehensive" || id === "comprehensive"), id];
    });
  };

  const handleCreateSession = async () => {
    if (submitLockRef.current || isSubmitting) return;
    const finalRole = (roleTitle || customRoleInput).trim();
    if (!finalRole) {
      setError("Vui lòng chọn hoặc nhập tên công việc ở Bước 1.");
      setStep(1);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setError("");

    try {
      const session = await createInterviewSession({
        sessionType: "practice",
        cvDocumentId: selectedCvId ? Number(selectedCvId) : undefined,
        practiceConfig: {
          target_role: finalRole,
          industry_id: contextSnapshot.industry_id,
          industry_name: contextSnapshot.industry_name,
          experience_level: experienceLevel,
          focus: focusAreas.join(", "),
          focus_areas: focusAreas,
          preset_id: presetId,
          question_count: selectedPreset.questionCount,
          language,
          custom_jd: customJdText.trim() || null,
          context_snapshot: contextSnapshot,
        },
      });
      navigate(`/luyen-tap/${session.id}/phong`);
    } catch (err) {
      setError(err?.message || "Không thể khởi tạo buổi phỏng vấn. Vui lòng thử lại.");
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Step Progress Strip */}
        <nav
          aria-label="Các bước thiết lập buổi phỏng vấn"
          className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] pb-4"
        >
          {STEPS.map((item, idx) => {
            const isCurrent = step === item.id;
            const isCompleted = step > item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 1 || roleTitle || customRoleInput.trim()) setStep(item.id);
                }}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-[10px] border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  isCurrent
                    ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
                    : isCompleted
                      ? "border-[var(--border)] bg-[var(--primary-soft)] text-[var(--primary)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="font-bold">
                  {isCompleted ? <Check size={13} strokeWidth={2.5} /> : `${idx + 1}.`}
                </span>
                <span>{item.title}</span>
              </button>
            );
          })}
        </nav>

        {error ? (
          <FeedbackBanner tone="error" compact message={error} onDismiss={() => setError("")} />
        ) : null}

        {/* STEP 1: Multi-Industry Discovery (34 industries, 2-column fluid layout) */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1 max-w-xl">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm ngành nghề, vị trí hoặc kỹ năng (VD: Kế toán, Lễ tân, Bán hàng, React...)"
                  className="ds-input h-11 w-full pl-10 text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customRoleInput}
                  onChange={(e) => setCustomRoleInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") applyCustomRole();
                  }}
                  placeholder="Hoặc tự nhập tên công việc..."
                  className="ds-input h-11 w-60 text-sm"
                />
                <Button variant="primary" onClick={applyCustomRole}>
                  Tự nhập công việc
                </Button>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left: Compact searchable list of 34 industries */}
              <aside className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] lg:col-span-5">
                <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Danh mục ngành nghề ({filteredIndustries.length}/34)
                  </span>
                </div>
                <div className="max-h-[520px] overflow-y-auto ds-list-divider">
                  {filteredIndustries.map((ind) => {
                    const active = activeIndustry?.id === ind.id;
                    return (
                      <button
                        key={ind.id}
                        type="button"
                        onClick={() => setSelectedIndustryId(ind.id)}
                        className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition cursor-pointer ${
                          active
                            ? "bg-[var(--primary-soft)] font-bold text-[var(--primary)]"
                            : "text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                        }`}
                      >
                        <span className="truncate">{ind.name}</span>
                        <ChevronRight size={15} className="shrink-0 opacity-60" />
                      </button>
                    );
                  })}
                  {!filteredIndustries.length && (
                    <div className="p-6 text-center text-sm text-[var(--text-muted)]">
                      Không thấy ngành nghề phù hợp. Hãy nhập trực tiếp tên công việc ở ô phía trên.
                    </div>
                  )}
                </div>
              </aside>

              {/* Right: Roles & Competencies for selected industry */}
              <section className="space-y-5 lg:col-span-7">
                <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5">
                  <div className="border-b border-[var(--border)] pb-4">
                    <p className="text-xs font-semibold text-[var(--text-muted)]">
                      {activeIndustry.category}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                      {activeIndustry.name}
                    </h2>
                    <p className="mt-2 text-xs text-[var(--text-secondary)]">
                      Tiêu chí đánh giá đặc thù: {activeIndustry.rubric.join(" · ")}
                    </p>
                  </div>

                  <div className="mt-4 ds-list-divider">
                    {(activeIndustry.roles || []).map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 space-y-1">
                          <h3 className="text-base font-bold text-[var(--text-primary)]">
                            {r.title}
                          </h3>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {r.specialization} — {(r.competencies || []).join(", ")}
                          </p>
                        </div>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            r.id === "custom_role"
                              ? document.querySelector('input[placeholder*="tự nhập"]')?.focus()
                              : selectRole(activeIndustry.id, r.title)
                          }
                        >
                          Chọn vị trí này
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* STEPS 2-6: 2-Column Builder (Interactive Left + Non-redundant Context Summary Right) */}
        {step >= 2 && (
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-8 space-y-6">
              {step === 2 && (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">
                      AI nên dựa vào thông tin nào để cá nhân hóa câu hỏi?
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      Bạn có thể chọn hồ sơ CV có sẵn hoặc bỏ qua CV và nhập nhanh kỹ năng của mình.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-[var(--text-primary)]">
                      Chọn hồ sơ CV (không bắt buộc)
                    </label>
                    <select
                      value={selectedCvId}
                      onChange={(e) => setSelectedCvId(e.target.value)}
                      className="ds-input h-11 w-full"
                    >
                      <option value="">Không dùng CV — tự nhập thông tin cơ bản</option>
                      {cvDocuments.map((doc) => (
                        <option key={doc.id} value={String(doc.id)}>
                          {doc.file_name || doc.name || `Hồ sơ #${doc.id}`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                        Kỹ năng nổi bật (phân cách bằng dấu phẩy)
                      </label>
                      <input
                        type="text"
                        value={manualSkills}
                        onChange={(e) => setManualSkills(e.target.value)}
                        placeholder="VD: Giao tiếp khách hàng, Excel, Đàm phán..."
                        className="ds-input h-11 w-full"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                        Kinh nghiệm tóm tắt (không bắt buộc)
                      </label>
                      <input
                        type="text"
                        value={manualExperience}
                        onChange={(e) => setManualExperience(e.target.value)}
                        placeholder="VD: 1 năm bán hàng, mới tốt nghiệp..."
                        className="ds-input h-11 w-full"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                      Mô tả công việc cụ thể (nếu có)
                    </label>
                    <textarea
                      rows={3}
                      value={customJdText}
                      onChange={(e) => setCustomJdText(e.target.value)}
                      placeholder="Dán yêu cầu công việc tại đây nếu bạn sắp phỏng vấn cho một vị trí cụ thể. Nếu để trống, AI sẽ dùng bộ tiêu chí tham khảo của ngành."
                      className="ds-input w-full py-2.5 text-sm"
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button variant="primary" onClick={() => setStep(3)}>
                      Chọn cấp độ kinh nghiệm
                    </Button>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">
                      Bạn đang ở cấp độ kinh nghiệm nào?
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      AI sẽ điều chỉnh độ sâu câu hỏi và tình huống phù hợp với giai đoạn nghề nghiệp của bạn.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {EXPERIENCE_LEVELS.map((lvl) => {
                      const active = experienceLevel === lvl.id;
                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setExperienceLevel(lvl.id)}
                          className={`rounded-[12px] border p-4 text-left transition cursor-pointer ${
                            active
                              ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                              : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]"
                          }`}
                        >
                          <div className="text-sm font-bold text-[var(--text-primary)]">
                            {lvl.label}
                          </div>
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">{lvl.hint}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-end">
                    <Button variant="primary" onClick={() => setStep(4)}>
                      Chọn trọng tâm luyện tập
                    </Button>
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">
                      Bạn muốn tập trung luyện nội dung nào?
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      Có thể chọn một hoặc nhiều nội dung phù hợp với mục tiêu buổi luyện tập.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {availableFocuses.map((item) => {
                      const active = focusAreas.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleFocus(item.id)}
                          className={`min-h-[42px] rounded-[10px] border px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                            active
                              ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-end">
                    <Button variant="primary" onClick={() => setStep(5)}>
                      Thiết lập trải nghiệm
                    </Button>
                  </div>
                </>
              )}

              {step === 5 && (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">
                      Thiết lập thời lượng và trải nghiệm phỏng vấn
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      Chọn cấu hình nhanh hoặc mở phần tùy chỉnh nâng cao nếu cần.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {INTERVIEW_PRESETS.map((preset) => {
                      const active = presetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setPresetId(preset.id)}
                          className={`rounded-[12px] border p-4 text-left transition cursor-pointer ${
                            active
                              ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                              : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]"
                          }`}
                        >
                          <div className="text-sm font-bold text-[var(--text-primary)]">
                            {preset.label}
                          </div>
                          <div className="mt-1 text-xs font-semibold text-[var(--primary)]">
                            ~{preset.durationMinutes} phút · {preset.questionCount} câu hỏi
                          </div>
                          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                            {preset.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="border-t border-[var(--border)] pt-4">
                    <button
                      type="button"
                      onClick={() => setShowAdvanced((v) => !v)}
                      className="text-sm font-semibold text-[var(--primary)] hover:underline cursor-pointer"
                    >
                      {showAdvanced ? "Ẩn tùy chỉnh nâng cao" : "Mở tùy chỉnh nâng cao (Ngôn ngữ)"}
                    </button>
                    {showAdvanced && (
                      <div className="mt-3 max-w-xs">
                        <label className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">
                          Ngôn ngữ phỏng vấn
                        </label>
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="ds-input h-10 w-full"
                        >
                          <option value="vi">Tiếng Việt</option>
                          <option value="en">Tiếng Anh</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <Button variant="primary" onClick={() => setStep(6)}>
                      Xem tóm tắt & Xác nhận
                    </Button>
                  </div>
                </>
              )}

              {step === 6 && (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">
                      Xác nhận tạo buổi phỏng vấn cá nhân hóa
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      Kiểm tra lại thông tin trước khi AI khởi tạo bộ câu hỏi dành riêng cho bạn.
                    </p>
                  </div>

                  <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] p-4 text-sm text-[var(--text-secondary)] flex items-start gap-3">
                    <Lock size={17} className="mt-0.5 shrink-0 text-[var(--primary)]" />
                    <div>
                      <strong className="text-[var(--text-primary)]">Phạm vi riêng tư:</strong>{" "}
                      Đây là buổi luyện tập cá nhân. CV, bản ghi âm/hình và kết quả đánh giá{" "}
                      <strong>không được chia sẻ với nhà tuyển dụng (HR)</strong>.
                    </div>
                  </div>

                  {contextSnapshot.disclaimer && (
                    <FeedbackBanner
                      tone="info"
                      compact
                      message={contextSnapshot.disclaimer}
                    />
                  )}

                  <div className="flex justify-end">
                    <Button
                      variant="primary"
                      size="lg"
                      isLoading={isSubmitting}
                      disabled={isSubmitting}
                      onClick={handleCreateSession}
                    >
                      <Mic size={17} /> Tạo buổi phỏng vấn ngay
                    </Button>
                  </div>
                </>
              )}
            </section>

            {/* Right: Contextual Summary Rail (non-redundant overview of choices) */}
            <aside className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 lg:col-span-4 h-fit space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                <Sparkles size={16} className="text-[var(--primary)]" />
                Ngữ cảnh buổi phỏng vấn
              </div>

              <dl className="ds-list-divider text-sm">
                <div className="py-2.5">
                  <dt className="text-xs text-[var(--text-muted)]">Công việc & Ngành</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--text-primary)]">
                    {contextSnapshot.role_title}
                  </dd>
                  <dd className="text-xs text-[var(--text-secondary)]">
                    {contextSnapshot.industry_name}
                  </dd>
                </div>

                <div className="py-2.5">
                  <dt className="text-xs text-[var(--text-muted)]">Cấp độ</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--text-primary)]">
                    {contextSnapshot.experience_level_label}
                  </dd>
                </div>

                <div className="py-2.5">
                  <dt className="text-xs text-[var(--text-muted)]">Nguồn dữ liệu cá nhân hóa</dt>
                  <dd className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {contextSnapshot.data_sources.has_cv
                      ? `Hồ sơ CV: ${contextSnapshot.data_sources.cv_file_name}`
                      : "Không dùng CV (cá nhân hóa theo ngành & kỹ năng nhập tay)"}
                  </dd>
                </div>

                <div className="py-2.5">
                  <dt className="text-xs text-[var(--text-muted)]">Cấu hình</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--text-primary)]">
                    {selectedPreset.label} ({selectedPreset.questionCount} câu · ~{selectedPreset.durationMinutes} phút)
                  </dd>
                </div>

                <div className="py-2.5">
                  <dt className="text-xs text-[var(--text-muted)]">Tiêu chí đánh giá áp dụng</dt>
                  <dd className="mt-1 flex flex-wrap gap-1.5">
                    {contextSnapshot.rubric.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-[var(--border)] bg-[var(--surface-secondary)] px-2 py-0.5 text-xs text-[var(--text-secondary)]"
                      >
                        {item}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
