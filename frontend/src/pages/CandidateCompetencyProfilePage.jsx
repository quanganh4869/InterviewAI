import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Mic, Save } from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, FeedbackBanner } from "../components/ui";
import { EXPERIENCE_LEVELS, INDUSTRIES } from "../data/industryTaxonomy";

const PROFILE_STORAGE_KEY = "aiia-competency-profile-v1";

function loadProfile() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(PROFILE_STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

export default function CandidateCompetencyProfilePage() {
  const navigate = useNavigate();
  const saved = loadProfile();

  const [form, setForm] = useState({
    industryId: saved.industryId || INDUSTRIES[0].id,
    targetRole: saved.targetRole || "",
    experienceLevel: saved.experienceLevel || "junior",
    yearsOfExperience: saved.yearsOfExperience || "",
    education: saved.education || "",
    hardSkills: saved.hardSkills || "",
    softSkills: saved.softSkills || "",
    languages: saved.languages || "Tiếng Việt",
    certifications: saved.certifications || "",
    careerGoal: saved.careerGoal || "",
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const handleChange = (field) => (e) => {
    setSavedNotice(false);
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(form));
      setSavedNotice(true);
    } catch {
      // ignore storage quota errors
    }
  };

  return (
    <MainLayout>
      <form onSubmit={handleSave} className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Thông tin tự khai báo giúp AI cá nhân hóa câu hỏi luyện tập mà không cần nhập lại nhiều lần.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              navigate(
                form.targetRole.trim()
                  ? `/luyen-phong-van?role=${encodeURIComponent(form.targetRole.trim())}`
                  : "/luyen-phong-van"
              )
            }
          >
            <Mic size={15} /> Luyện phỏng vấn với hồ sơ này
          </Button>
        </div>

        {savedNotice && (
          <FeedbackBanner
            tone="success"
            compact
            message="Đã lưu hồ sơ năng lực cá nhân trên thiết bị của bạn."
            onDismiss={() => setSavedNotice(false)}
          />
        )}

        <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                Nhóm ngành quan tâm
              </label>
              <select
                value={form.industryId}
                onChange={handleChange("industryId")}
                className="ds-input h-11 w-full"
              >
                {INDUSTRIES.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                Vị trí mong muốn
              </label>
              <input
                type="text"
                value={form.targetRole}
                onChange={handleChange("targetRole")}
                placeholder="VD: Kế toán tổng hợp, Nhân viên kinh doanh..."
                className="ds-input h-11 w-full"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                Cấp độ kinh nghiệm
              </label>
              <select
                value={form.experienceLevel}
                onChange={handleChange("experienceLevel")}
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
                Số năm kinh nghiệm
              </label>
              <input
                type="text"
                value={form.yearsOfExperience}
                onChange={handleChange("yearsOfExperience")}
                placeholder="VD: Chưa có / 1 năm / 3 năm"
                className="ds-input h-11 w-full"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                Kỹ năng chuyên môn
              </label>
              <input
                type="text"
                value={form.hardSkills}
                onChange={handleChange("hardSkills")}
                placeholder="Phân cách bằng dấu phẩy..."
                className="ds-input h-11 w-full"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                Kỹ năng mềm
              </label>
              <input
                type="text"
                value={form.softSkills}
                onChange={handleChange("softSkills")}
                placeholder="VD: Giao tiếp, làm việc nhóm, xử lý tình huống"
                className="ds-input h-11 w-full"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                Học vấn & Chứng chỉ
              </label>
              <input
                type="text"
                value={form.education}
                onChange={handleChange("education")}
                placeholder="VD: Cử nhân Kinh tế, IELTS 6.5..."
                className="ds-input h-11 w-full"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                Ngoại ngữ
              </label>
              <input
                type="text"
                value={form.languages}
                onChange={handleChange("languages")}
                placeholder="VD: Tiếng Việt, Tiếng Anh giao tiếp"
                className="ds-input h-11 w-full"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
              Mục tiêu nghề nghiệp & nội dung muốn cải thiện
            </label>
            <textarea
              rows={3}
              value={form.careerGoal}
              onChange={handleChange("careerGoal")}
              placeholder="VD: Muốn cải thiện cách trả lời câu hỏi tình huống và tự tin hơn khi phỏng vấn trực tiếp."
              className="ds-input w-full py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <CheckCircle2 size={14} className="text-[var(--primary)]" />
              Thông tin tự khai báo được phân biệt rõ với năng lực đã đánh giá qua phỏng vấn.
            </span>
            <Button type="submit" variant="primary">
              <Save size={15} /> Lưu hồ sơ năng lực
            </Button>
          </div>
        </section>
      </form>
    </MainLayout>
  );
}
