import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Activity,
  BriefcaseBusiness,
  Building2,
  Calculator,
  Car,
  Check,
  Code2,
  Cpu,
  Factory,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  Hotel,
  Landmark,
  Layers,
  Leaf,
  Lock,
  Megaphone,
  Mic,
  PackageCheck,
  Palette,
  Pill,
  Scale,
  Search,
  Shield,
  Ship,
  ShoppingBag,
  Sparkles,
  Truck,
  Users,
  Utensils,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, ConfirmDialog, FeedbackBanner } from "../components/ui";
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

const INDUSTRY_ICONS = {
  it_software: Code2,
  data_ai: Cpu,
  cybersecurity: Shield,
  finance_banking: Landmark,
  accounting_audit: Calculator,
  insurance: Shield,
  sales_business: BriefcaseBusiness,
  marketing_media: Megaphone,
  hr_recruitment: Users,
  admin_office: Building2,
  education_training: GraduationCap,
  healthcare: Activity,
  pharma: Pill,
  hospitality_tourism: Hotel,
  fnb_restaurant: Utensils,
  logistics_supply_chain: PackageCheck,
  import_export: Ship,
  transportation: Truck,
  customer_service: HeartHandshake,
  retail_ecommerce: ShoppingBag,
  design_creative: Palette,
  architecture_construction: Layers,
  real_estate: Building2,
  manufacturing: Factory,
  mechanical_engineering: Wrench,
  electrical_electronics: Zap,
  automotive: Car,
  legal_law: Scale,
  agriculture_environment: Leaf,
  energy: Zap,
  scientific_research: FlaskConical,
  social_services: HeartHandshake,
  management_executive: Users,
  other: Sparkles,
};

const STEPS = [
  { id: 1, title: "Ngành nghề" },
  { id: 2, title: "Hồ sơ" },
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
  const [detailIndustry, setDetailIndustry] = useState(null);
  const [selectedIndustryId, setSelectedIndustryId] = useState(() =>
    initialRole ? findIndustryByRoleTitle(initialRole).id : INDUSTRIES[0].id
  );
  const [roleTitle, setRoleTitle] = useState(initialRole);
  const [customRoleInput, setCustomRoleInput] = useState("");

  // Step 2: Data sources (CV optional)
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

  // Unsaved-input guard & modal confirmation
  const [pendingAction, setPendingAction] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submitLockRef = useRef(false);

  const hasUnsavedInput = useMemo(() => {
    if (step < 2) return false;
    return Boolean(
      manualSkills.trim() ||
        manualExperience.trim() ||
        customJdText.trim() ||
        step > 2
    );
  }, [step, manualSkills, manualExperience, customJdText]);

  // Warn before browser tab reload/close while filling out interview info
  useEffect(() => {
    if (!hasUnsavedInput || isSubmitting) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedInput, isSubmitting]);

  // Close industry detail modal on Escape
  useEffect(() => {
    if (!detailIndustry) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setDetailIndustry(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailIndustry]);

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
    () => INDUSTRIES.find((i) => i.id === selectedIndustryId) || INDUSTRIES[0],
    [selectedIndustryId]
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
    setDetailIndustry(null);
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

  const guardedStepChange = (targetStep) => {
    if (targetStep === step) return;
    if (targetStep === 1 && hasUnsavedInput) {
      setPendingAction({
        title: "Đổi ngành nghề / công việc?",
        message:
          "Bạn đang nhập thông tin thiết lập buổi phỏng vấn. Quay lại chọn ngành khác có thể làm thay đổi ngữ cảnh vừa nhập.",
        confirmLabel: "Vẫn đổi công việc",
        run: () => setStep(1),
      });
      return;
    }
    if (targetStep === 1 || roleTitle || customRoleInput.trim()) {
      setStep(targetStep);
    }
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
        {/* Compact Step Bar */}
        <nav
          aria-label="Các bước thiết lập buổi phỏng vấn"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            {STEPS.map((item, idx) => {
              const isCurrent = step === item.id;
              const isCompleted = step > item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => guardedStepChange(item.id)}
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
          </div>

          {step >= 2 && roleTitle ? (
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Đang thiết lập: <strong className="text-[var(--text-primary)]">{roleTitle}</strong>
            </span>
          ) : null}
        </nav>

        {error ? (
          <FeedbackBanner tone="error" compact message={error} onDismiss={() => setError("")} />
        ) : null}

        {/* STEP 1: Compact Icon Grid of 34 Industries + Click to Open Detail Modal */}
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
                  placeholder="Tìm ngành nghề hoặc vị trí (VD: Kế toán, Lễ tân, Bán hàng, React...)"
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
                  placeholder="Hoặc tự nhập công việc..."
                  className="ds-input h-11 w-56 text-sm"
                />
                <Button variant="primary" onClick={applyCustomRole}>
                  Tự nhập
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {filteredIndustries.map((ind) => {
                const Icon = INDUSTRY_ICONS[ind.id] || BriefcaseBusiness;
                return (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => setDetailIndustry(ind)}
                    className="group flex flex-col items-center justify-center gap-2.5 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4 text-center transition hover:border-[var(--primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-[12px] bg-[var(--primary-soft)] text-[var(--primary)] transition group-hover:scale-105">
                      <Icon size={20} />
                    </span>
                    <span className="line-clamp-2 text-xs font-semibold leading-snug text-[var(--text-primary)]">
                      {ind.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {!filteredIndustries.length && (
              <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-muted)]">
                Không tìm thấy ngành nghề phù hợp. Hãy nhập trực tiếp tên công việc ở ô phía trên để bắt đầu ngay.
              </div>
            )}
          </div>
        )}

        {/* STEPS 2-6: Focused Compact Form Container (hạn chế bấm nhầm khi đang nhập) */}
        {step >= 2 && (
          <div className="mx-auto w-full max-w-2xl">
            <section className="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 space-y-6 shadow-xs">
              {step === 2 && (
                <>
                  <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                    <div>
                      <h2 className="text-lg font-bold text-[var(--text-primary)]">
                        Thông tin cá nhân hóa câu hỏi
                      </h2>
                      <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        Chọn CV có sẵn hoặc nhập nhanh kỹ năng của bạn (có thể bỏ qua CV).
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => guardedStepChange(1)}>
                      Đổi ngành
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                        Hồ sơ CV (không bắt buộc)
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

                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                        Mô tả công việc cụ thể (nếu có)
                      </label>
                      <textarea
                        rows={3}
                        value={customJdText}
                        onChange={(e) => setCustomJdText(e.target.value)}
                        placeholder="Dán yêu cầu công việc tại đây nếu có. Nếu để trống, AI sẽ dùng tiêu chí chuẩn của ngành."
                        className="ds-input w-full py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-[var(--border)] pt-4">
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
                      Cấp độ kinh nghiệm của bạn
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      AI điều chỉnh độ sâu câu hỏi và tình huống theo giai đoạn nghề nghiệp.
                    </p>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {EXPERIENCE_LEVELS.map((lvl) => {
                      const active = experienceLevel === lvl.id;
                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setExperienceLevel(lvl.id)}
                          className={`rounded-[12px] border p-3.5 text-left transition cursor-pointer ${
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

                  <div className="flex justify-end border-t border-[var(--border)] pt-4">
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
                      Nội dung muốn tập trung luyện
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      Chọn một hoặc nhiều trọng tâm phù hợp với mục tiêu của bạn.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {availableFocuses.map((item) => {
                      const active = focusAreas.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleFocus(item.id)}
                          className={`min-h-[40px] rounded-[10px] border px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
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

                  <div className="flex justify-end border-t border-[var(--border)] pt-4">
                    <Button variant="primary" onClick={() => setStep(5)}>
                      Thiết lập thời lượng
                    </Button>
                  </div>
                </>
              )}

              {step === 5 && (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">
                      Thời lượng và trải nghiệm phỏng vấn
                    </h2>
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
                            ~{preset.durationMinutes} phút · {preset.questionCount} câu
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
                      {showAdvanced ? "Ẩn tùy chỉnh ngôn ngữ" : "Tùy chỉnh ngôn ngữ"}
                    </button>
                    {showAdvanced && (
                      <div className="mt-3 max-w-xs">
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

                  <div className="flex justify-end border-t border-[var(--border)] pt-4">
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
                      Xác nhận tạo buổi phỏng vấn
                    </h2>
                  </div>

                  <dl className="ds-list-divider text-sm rounded-[12px] border border-[var(--border)] px-4">
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[var(--text-muted)]">Vị trí & Ngành</dt>
                      <dd className="text-right font-semibold text-[var(--text-primary)]">
                        {contextSnapshot.role_title} ({contextSnapshot.industry_name})
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[var(--text-muted)]">Cấp độ</dt>
                      <dd className="font-semibold text-[var(--text-primary)]">
                        {contextSnapshot.experience_level_label}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[var(--text-muted)]">Cấu hình</dt>
                      <dd className="font-semibold text-[var(--text-primary)]">
                        {selectedPreset.label} ({selectedPreset.questionCount} câu · ~{selectedPreset.durationMinutes} phút)
                      </dd>
                    </div>
                  </dl>

                  <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5 text-xs text-[var(--text-secondary)] flex items-start gap-2.5">
                    <Lock size={15} className="mt-0.5 shrink-0 text-[var(--primary)]" />
                    <span>
                      Buổi luyện tập cá nhân hoàn toàn riêng tư, không chia sẻ với nhà tuyển dụng.
                    </span>
                  </div>

                  {contextSnapshot.disclaimer && (
                    <FeedbackBanner tone="info" compact message={contextSnapshot.disclaimer} />
                  )}

                  <div className="flex justify-end border-t border-[var(--border)] pt-4">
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
          </div>
        )}
      </div>

      {/* Industry Detail Modal when clicking an industry icon */}
      {detailIndustry ? (
        <div
          className="fixed inset-0 z-[220] grid place-items-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={() => setDetailIndustry(null)}
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={detailIndustry.name}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl space-y-5"
          >
            <button
              type="button"
              onClick={() => setDetailIndustry(null)}
              aria-label="Đóng cửa sổ"
              className="absolute right-4 top-4 grid h-9 w-9 cursor-pointer place-items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X size={16} />
            </button>

            <div className="pr-10">
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                {detailIndustry.category}
              </p>
              <h2 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                {detailIndustry.name}
              </h2>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Tiêu chí đánh giá: {detailIndustry.rubric.join(" · ")}
              </p>
            </div>

            <div className="max-h-[55vh] overflow-y-auto ds-list-divider">
              {(detailIndustry.roles || []).map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{r.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {r.specialization} — {(r.competencies || []).join(", ")}
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      if (r.id === "custom_role") {
                        setDetailIndustry(null);
                        setTimeout(() => {
                          document.querySelector('input[placeholder*="tự nhập"]')?.focus();
                        }, 50);
                      } else {
                        selectRole(detailIndustry.id, r.title);
                      }
                    }}
                  >
                    Chọn vị trí
                  </Button>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* Confirmation Guard when user is entering info */}
      <ConfirmDialog
        open={Boolean(pendingAction)}
        tone="warning"
        title={pendingAction?.title || "Xác nhận rời khỏi"}
        message={pendingAction?.message || ""}
        confirmLabel={pendingAction?.confirmLabel || "Tiếp tục"}
        cancelLabel="Ở lại tiếp tục nhập"
        onCancel={() => setPendingAction(null)}
        onConfirm={() => {
          const fn = pendingAction?.run;
          setPendingAction(null);
          fn?.();
        }}
      />
    </MainLayout>
  );
}
