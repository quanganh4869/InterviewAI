import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Award,
  BriefcaseBusiness,
  Building2,
  Calculator,
  Car,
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

export default function PersonalizedInterviewPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") || "";

  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(Boolean(initialRole));
  const [activeIndustryId, setActiveIndustryId] = useState(() =>
    initialRole ? findIndustryByRoleTitle(initialRole).id : INDUSTRIES[0].id
  );
  const [roleTitle, setRoleTitle] = useState(initialRole);

  // Single unified form state
  const [cvDocuments, setCvDocuments] = useState([]);
  const [selectedCvId, setSelectedCvId] = useState("");
  const [manualSkills, setManualSkills] = useState("");
  const [manualExperience, setManualExperience] = useState("");
  const [customJdText, setCustomJdText] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("junior");
  const [focusAreas, setFocusAreas] = useState(["comprehensive"]);
  const [presetId, setPresetId] = useState("standard");
  const [language, setLanguage] = useState("vi");

  // Unsaved-input guard & submit lock
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submitLockRef = useRef(false);

  const hasUnsavedInput = useMemo(() => {
    if (!modalOpen) return false;
    return Boolean(
      manualSkills.trim() ||
        manualExperience.trim() ||
        customJdText.trim() ||
        (activeIndustryId === "other" && roleTitle.trim())
    );
  }, [modalOpen, manualSkills, manualExperience, customJdText, activeIndustryId, roleTitle]);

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
      roleTitle,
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
    const defaultRole = ind.id === "other" ? "" : ind.roles?.[0]?.title || "";
    setRoleTitle(defaultRole);
    setError("");
    setModalOpen(true);
  };

  const openCustomRoleModal = (titleText) => {
    const cleaned = titleText.trim();
    if (!cleaned) return;
    const inferred = findIndustryByRoleTitle(cleaned);
    setActiveIndustryId(inferred.id);
    setRoleTitle(cleaned);
    setError("");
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

  const toggleFocus = (id) => {
    setFocusAreas((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((item) => item !== id);
        return next.length ? next : ["comprehensive"];
      }
      return [...prev.filter((item) => item !== "comprehensive" || id === "comprehensive"), id];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;
    const finalRole = roleTitle.trim();
    if (!finalRole) {
      setError("Vui lòng chọn hoặc nhập tên công việc bạn muốn luyện phỏng vấn.");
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
      {/* Clean Page: Single Search Input + Compact Industry Icon Grid */}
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

      {/* Large Single-Form Modal: Blurred Backdrop, Only X button closes (clicking outside does NOT close) */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-[220] grid place-items-center bg-slate-950/55 p-4 backdrop-blur-md"
          role="presentation"
        >
          <form
            onSubmit={handleSubmit}
            role="dialog"
            aria-modal="true"
            aria-label={activeIndustry.name}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
          >
            {/* Header with X Close Button */}
            <header className="flex items-start justify-between gap-4 border-b border-[var(--border)] px-7 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {activeIndustry.category}
                </p>
                <h2 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                  {activeIndustry.name}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Tiêu chí đánh giá: {activeIndustry.rubric.join(" · ")}
                </p>
              </div>

              <button
                type="button"
                onClick={requestCloseModal}
                aria-label="Đóng cửa sổ"
                title="Đóng"
                className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
              >
                <X size={18} />
              </button>
            </header>

            {/* Single Scrollable Unified Form Body */}
            <div className="flex-1 overflow-y-auto px-7 py-6 space-y-6">
              {error ? (
                <FeedbackBanner tone="error" compact message={error} onDismiss={() => setError("")} />
              ) : null}

              {/* 1. Position / Role */}
              <div className="space-y-2.5">
                <label className="block text-sm font-bold text-[var(--text-primary)]">
                  1. Vị trí bạn muốn luyện phỏng vấn
                </label>
                {activeIndustry.id === "other" ? (
                  <input
                    type="text"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    placeholder="Nhập tên công việc mong muốn (VD: Điều phối sự kiện, Kỹ sư nông nghiệp...)"
                    className="ds-input h-11 w-full"
                    autoFocus
                  />
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {(activeIndustry.roles || []).map((r) => {
                      const active = roleTitle === r.title;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setRoleTitle(r.title)}
                          className={`rounded-[12px] border p-3.5 text-left transition cursor-pointer ${
                            active
                              ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                              : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]"
                          }`}
                        >
                          <div className="text-sm font-bold text-[var(--text-primary)]">
                            {r.title}
                          </div>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {r.specialization} — {(r.competencies || []).join(", ")}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2. Profile & CV Info */}
              <div className="grid gap-4 sm:grid-cols-2 border-t border-[var(--border)] pt-5">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                    2. Hồ sơ CV (không bắt buộc)
                  </label>
                  <select
                    value={selectedCvId}
                    onChange={(e) => setSelectedCvId(e.target.value)}
                    className="ds-input h-11 w-full"
                  >
                    <option value="">Không dùng CV — tự nhập thông tin</option>
                    {cvDocuments.map((doc) => (
                      <option key={doc.id} value={String(doc.id)}>
                        {doc.file_name || doc.name || `Hồ sơ #${doc.id}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                    Kỹ năng nổi bật
                  </label>
                  <input
                    type="text"
                    value={manualSkills}
                    onChange={(e) => setManualSkills(e.target.value)}
                    placeholder="VD: Giao tiếp, Excel, Đàm phán..."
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
                    placeholder="VD: 1 năm bán hàng, sinh viên năm cuối..."
                    className="ds-input h-11 w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                      Cấp độ
                    </label>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="ds-input h-11 w-full"
                    >
                      {EXPERIENCE_LEVELS.map((lvl) => (
                        <option key={lvl.id} value={lvl.id}>
                          {lvl.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                      Ngôn ngữ
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="ds-input h-11 w-full"
                    >
                      <option value="vi">Tiếng Việt</option>
                      <option value="en">Tiếng Anh</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 3. Custom JD */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                  Mô tả công việc cụ thể (nếu có)
                </label>
                <textarea
                  rows={2}
                  value={customJdText}
                  onChange={(e) => setCustomJdText(e.target.value)}
                  placeholder="Dán yêu cầu công việc tại đây nếu có. Nếu để trống, AI dùng tiêu chí chuẩn của ngành."
                  className="ds-input w-full py-2.5 text-sm"
                />
              </div>

              {/* 4. Focus Areas & Duration Presets */}
              <div className="grid gap-5 lg:grid-cols-12 border-t border-[var(--border)] pt-5">
                <div className="space-y-2.5 lg:col-span-7">
                  <label className="block text-sm font-bold text-[var(--text-primary)]">
                    3. Trọng tâm luyện tập
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableFocuses.map((item) => {
                      const active = focusAreas.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleFocus(item.id)}
                          className={`min-h-[38px] rounded-[10px] border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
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
                </div>

                <div className="space-y-2.5 lg:col-span-5">
                  <label className="block text-sm font-bold text-[var(--text-primary)]">
                    4. Thời lượng & Số câu hỏi
                  </label>
                  <div className="space-y-2">
                    {INTERVIEW_PRESETS.map((preset) => {
                      const active = presetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setPresetId(preset.id)}
                          className={`flex w-full items-center justify-between gap-3 rounded-[10px] border px-3.5 py-2.5 text-left transition cursor-pointer ${
                            active
                              ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                              : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]"
                          }`}
                        >
                          <span className="text-xs font-bold text-[var(--text-primary)]">
                            {preset.label}
                          </span>
                          <span className="text-xs font-semibold text-[var(--primary)]">
                            {preset.questionCount} câu · ~{preset.durationMinutes}p
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {contextSnapshot.disclaimer && (
                <FeedbackBanner tone="info" compact message={contextSnapshot.disclaimer} />
              )}
            </div>

            {/* Footer */}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface-secondary)] px-7 py-4">
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <Lock size={14} className="shrink-0 text-[var(--primary)]" />
                <span>Buổi luyện tập cá nhân riêng tư, không chia sẻ với HR.</span>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isSubmitting}
                disabled={isSubmitting}
              >
                <Mic size={17} /> Tạo buổi phỏng vấn ngay
              </Button>
            </footer>
          </form>
        </div>
      ) : null}

      {/* Confirmation Guard when clicking X while entering info */}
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
