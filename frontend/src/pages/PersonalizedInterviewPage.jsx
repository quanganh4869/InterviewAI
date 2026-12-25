import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Calculator,
  Car,
  Check,
  Compass,
  Cpu,
  Code2,
  Factory,
  FlaskConical,
  Globe,
  GraduationCap,
  HardHat,
  HeartHandshake,
  Home,
  Hotel,
  Landmark,
  Leaf,
  Lock,
  Megaphone,
  Mic,
  PackageCheck,
  Palette,
  Pill,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Ship,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Truck,
  UserCheck,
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
  cybersecurity: ShieldAlert,
  finance_banking: Landmark,
  accounting_audit: Calculator,
  insurance: ShieldCheck,
  sales_business: BriefcaseBusiness,
  marketing_media: Megaphone,
  hr_recruitment: UserCheck,
  admin_office: Building2,
  education_training: GraduationCap,
  healthcare: Stethoscope,
  pharma: Pill,
  hospitality_tourism: Hotel,
  fnb_restaurant: Utensils,
  logistics_supply_chain: PackageCheck,
  import_export: Ship,
  transportation: Truck,
  customer_service: HeartHandshake,
  retail_ecommerce: ShoppingBag,
  design_creative: Palette,
  architecture_construction: HardHat,
  real_estate: Home,
  manufacturing: Factory,
  mechanical_engineering: Wrench,
  electrical_electronics: Zap,
  automotive: Car,
  legal_law: Scale,
  agriculture_environment: Leaf,
  energy: Compass,
  scientific_research: FlaskConical,
  social_services: Globe,
  management_executive: Award,
  other: Sparkles,
};

const MODAL_STEPS = [
  { id: 1, title: "Vị trí" },
  { id: 2, title: "Hồ sơ" },
  { id: 3, title: "Cấp độ" },
  { id: 4, title: "Trọng tâm" },
  { id: 5, title: "Thời lượng" },
  { id: 6, title: "Xác nhận" },
];

export default function PersonalizedInterviewPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") || "";

  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(Boolean(initialRole));
  const [modalStep, setModalStep] = useState(initialRole ? 2 : 1);
  const [activeIndustryId, setActiveIndustryId] = useState(() =>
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
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submitLockRef = useRef(false);

  const hasUnsavedInput = useMemo(() => {
    if (!modalOpen || modalStep < 2) return false;
    return Boolean(
      manualSkills.trim() ||
        manualExperience.trim() ||
        customJdText.trim() ||
        modalStep > 2
    );
  }, [modalOpen, modalStep, manualSkills, manualExperience, customJdText]);

  useEffect(() => {
    if (!hasUnsavedInput || isSubmitting) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedInput, isSubmitting]);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") requestCloseModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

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
    () => INDUSTRIES.find((i) => i.id === activeIndustryId) || INDUSTRIES[0],
    [activeIndustryId]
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

  const openIndustryModal = (ind) => {
    setActiveIndustryId(ind.id);
    setRoleTitle("");
    setCustomRoleInput("");
    setError("");
    setModalStep(1);
    setModalOpen(true);
  };

  const openCustomRoleModal = (titleText) => {
    const cleaned = titleText.trim();
    if (!cleaned) return;
    const inferred = findIndustryByRoleTitle(cleaned);
    setActiveIndustryId(inferred.id);
    setRoleTitle(cleaned);
    setError("");
    setModalStep(2);
    setModalOpen(true);
  };

  const forceCloseModal = () => {
    setConfirmCloseOpen(false);
    setModalOpen(false);
    setError("");
  };

  const requestCloseModal = () => {
    if (isSubmitting) return;
    if (hasUnsavedInput) {
      setConfirmCloseOpen(true);
      return;
    }
    forceCloseModal();
  };

  const selectRoleInModal = (title) => {
    setRoleTitle(title);
    setError("");
    setModalStep(2);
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
      setError("Vui lòng chọn hoặc nhập tên công việc.");
      setModalStep(1);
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
      {/* Clean Page: Single Search Input + Compact Industry Icon Grid (No steps, no duplicate inputs) */}
      <div className="space-y-6">
        <div className="relative max-w-xl">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm ngành nghề hoặc vị trí công việc..."
            className="ds-input h-11 w-full pl-10 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filteredIndustries.map((ind) => {
            const Icon = INDUSTRY_ICONS[ind.id] || BriefcaseBusiness;
            return (
              <button
                key={ind.id}
                type="button"
                onClick={() => openIndustryModal(ind)}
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

        {!filteredIndustries.length && searchQuery.trim() && (
          <div className="flex flex-col items-center gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
            <p className="text-sm text-[var(--text-secondary)]">
              Chưa có mục phù hợp với &ldquo;{searchQuery.trim()}&rdquo; trong danh mục.
            </p>
            <Button variant="primary" onClick={() => openCustomRoleModal(searchQuery)}>
              Luyện phỏng vấn vị trí &ldquo;{searchQuery.trim()}&rdquo;
            </Button>
          </div>
        )}
      </div>

      {/* Focused Multi-Step Modal inside Industry Detail Window */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-[220] grid place-items-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={requestCloseModal}
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={roleTitle || activeIndustry.name}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[18px] border border-[var(--border)] bg-[var(--surface)] shadow-xl"
          >
            {/* Modal Header */}
            <header className="border-b border-[var(--border)] px-6 py-4 pr-14 space-y-3">
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  {activeIndustry.name}
                </p>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  {modalStep === 1 ? activeIndustry.category : roleTitle}
                </h2>
              </div>

              {/* Step indicator lives INSIDE the modal */}
              <nav aria-label="Tiến trình thiết lập" className="flex flex-wrap gap-1.5">
                {MODAL_STEPS.map((item, idx) => {
                  const isCurrent = modalStep === item.id;
                  const isDone = modalStep > item.id;
                  const canJump = item.id === 1 || Boolean(roleTitle.trim());
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!canJump}
                      onClick={() => canJump && setModalStep(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-xs font-semibold transition ${
                        isCurrent
                          ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                          : isDone
                            ? "bg-[var(--primary-soft)] text-[var(--primary)] cursor-pointer"
                            : "bg-[var(--surface-secondary)] text-[var(--text-muted)] disabled:opacity-50"
                      }`}
                    >
                      <span>{isDone ? <Check size={12} strokeWidth={2.5} /> : `${idx + 1}.`}</span>
                      <span>{item.title}</span>
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={requestCloseModal}
                aria-label="Đóng cửa sổ"
                className="absolute right-4 top-4 grid h-9 w-9 cursor-pointer place-items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X size={16} />
              </button>
            </header>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {error ? (
                <FeedbackBanner tone="error" compact message={error} onDismiss={() => setError("")} />
              ) : null}

              {modalStep === 1 && (
                <div className="space-y-4">
                  <p className="text-xs text-[var(--text-secondary)]">
                    Tiêu chí đánh giá: {activeIndustry.rubric.join(" · ")}
                  </p>

                  {activeIndustry.id === "other" ? (
                    <div className="space-y-3">
                      <label className="block text-sm font-semibold text-[var(--text-primary)]">
                        Nhập tên công việc bạn muốn luyện phỏng vấn
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={customRoleInput}
                          onChange={(e) => setCustomRoleInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && customRoleInput.trim()) {
                              selectRoleInModal(customRoleInput.trim());
                            }
                          }}
                          placeholder="VD: Kỹ sư Nông nghiệp công nghệ cao, Điều phối sự kiện..."
                          className="ds-input h-11 flex-1"
                          autoFocus
                        />
                        <Button
                          variant="primary"
                          onClick={() => {
                            if (!customRoleInput.trim()) {
                              setError("Vui lòng nhập tên công việc.");
                              return;
                            }
                            selectRoleInModal(customRoleInput.trim());
                          }}
                        >
                          Chọn
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="ds-list-divider rounded-[12px] border border-[var(--border)] px-4">
                      {(activeIndustry.roles || []).map((r) => (
                        <div
                          key={r.id}
                          className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <h3 className="text-sm font-bold text-[var(--text-primary)]">
                              {r.title}
                            </h3>
                            <p className="text-xs text-[var(--text-secondary)]">
                              {r.specialization} — {(r.competencies || []).join(", ")}
                            </p>
                          </div>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => selectRoleInModal(r.title)}
                          >
                            Chọn vị trí
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {modalStep === 2 && (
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
              )}

              {modalStep === 3 && (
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
              )}

              {modalStep === 4 && (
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
              )}

              {modalStep === 5 && (
                <div className="space-y-4">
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

                  <div className="border-t border-[var(--border)] pt-3">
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
                </div>
              )}

              {modalStep === 6 && (
                <div className="space-y-4">
                  <dl className="ds-list-divider text-sm rounded-[12px] border border-[var(--border)] px-4">
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[var(--text-muted)]">Cấp độ</dt>
                      <dd className="font-semibold text-[var(--text-primary)]">
                        {contextSnapshot.experience_level_label}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[var(--text-muted)]">Nguồn dữ liệu</dt>
                      <dd className="text-right font-semibold text-[var(--text-primary)]">
                        {contextSnapshot.data_sources.has_cv
                          ? contextSnapshot.data_sources.cv_file_name
                          : "Thông tin nhập trực tiếp"}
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
                </div>
              )}
            </div>

            {/* Modal Footer */}
            {modalStep >= 2 && (
              <footer className="flex items-center justify-end gap-2.5 border-t border-[var(--border)] px-6 py-4">
                {modalStep < 6 ? (
                  <Button variant="primary" onClick={() => setModalStep((s) => s + 1)}>
                    {MODAL_STEPS[modalStep]?.title
                      ? `Tiếp: ${MODAL_STEPS[modalStep].title}`
                      : "Bước tiếp theo"}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    isLoading={isSubmitting}
                    disabled={isSubmitting}
                    onClick={handleCreateSession}
                  >
                    <Mic size={16} /> Tạo buổi phỏng vấn ngay
                  </Button>
                )}
              </footer>
            )}
          </section>
        </div>
      ) : null}

      {/* Guard against accidental click-away while entering info */}
      <ConfirmDialog
        open={confirmCloseOpen}
        tone="warning"
        title="Đóng cửa sổ thiết lập?"
        message="Bạn đang nhập thông tin cho buổi phỏng vấn. Nếu đóng cửa sổ lúc này, nội dung vừa nhập có thể bị mất."
        confirmLabel="Vẫn đóng"
        cancelLabel="Ở lại tiếp tục nhập"
        onCancel={() => setConfirmCloseOpen(false)}
        onConfirm={forceCloseModal}
      />
    </MainLayout>
  );
}
