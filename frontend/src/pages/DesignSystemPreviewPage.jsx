import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  Info,
  Mic,
  Palette,
  Search,
  ShieldAlert,
  Sparkles,
  Volume2,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  FeedbackBanner,
  RoleBadge,
  SectionCard,
  Skeleton,
  StatusBadge,
  ThemeToggleButton,
} from "../components/ui";
import { getStoredTheme, subscribeTheme } from "../utils/themeController";

const THEMES = [
  {
    id: "landing",
    label: "Landing Page",
    subtitle: "Warm Sand & Soft Indigo",
    darkSubtitle: "Warm Graphite & Soft Indigo",
    swatches: [
      { name: "Background", hex: "#F9F7F3" },
      { name: "Surface", hex: "#FFFFFF" },
      { name: "Secondary Bg", hex: "#F0EBE3" },
      { name: "Border", hex: "#E5DBCE" },
      { name: "Accent", hex: "#747CC5" },
      { name: "Action", hex: "#555DA8" },
      { name: "Text Primary", hex: "#292D3A" },
    ],
    darkSwatches: [
      { name: "Background", hex: "#171614" },
      { name: "Surface", hex: "#211F1C" },
      { name: "Elevated", hex: "#2B2824" },
      { name: "Border", hex: "#3B3732" },
      { name: "Primary Accent", hex: "#A5ACE8" },
      { name: "Text Primary", hex: "#F1EEE8" },
      { name: "Text Secondary", hex: "#B5AFA6" },
    ],
  },
  {
    id: "user",
    label: "User / Candidate",
    subtitle: "Soft Indigo",
    darkSubtitle: "Midnight Indigo",
    swatches: [
      { name: "Background", hex: "#F7F8FC" },
      { name: "Surface", hex: "#FFFFFF" },
      { name: "Primary Soft", hex: "#EEF0FA" },
      { name: "Border", hex: "#DCDFF0" },
      { name: "Primary Accent", hex: "#747CC5" },
      { name: "Primary Action", hex: "#555DA8" },
      { name: "Text Primary", hex: "#252B42" },
    ],
    darkSwatches: [
      { name: "Background", hex: "#151722" },
      { name: "Surface", hex: "#1D2030" },
      { name: "Elevated", hex: "#262A3D" },
      { name: "Border", hex: "#353A50" },
      { name: "Primary Accent", hex: "#A5ACE8" },
      { name: "Primary Action", hex: "#929BDF" },
      { name: "Text Primary", hex: "#EEF0F8" },
    ],
  },
  {
    id: "hr",
    label: "HR / Recruiter",
    subtitle: "Sage Green",
    darkSubtitle: "Dark Sage",
    swatches: [
      { name: "Background", hex: "#F5F7F4" },
      { name: "Surface", hex: "#FFFFFF" },
      { name: "Primary Soft", hex: "#E8EFE7" },
      { name: "Border", hex: "#D4E1D5" },
      { name: "Primary Accent", hex: "#789783" },
      { name: "Primary Action", hex: "#476B55" },
      { name: "Text Primary", hex: "#293D34" },
    ],
    darkSwatches: [
      { name: "Background", hex: "#151C18" },
      { name: "Surface", hex: "#1D2721" },
      { name: "Elevated", hex: "#28342C" },
      { name: "Border", hex: "#36463C" },
      { name: "Primary Accent", hex: "#A3C4AE" },
      { name: "Primary Action", hex: "#8CB49A" },
      { name: "Text Primary", hex: "#EAF2EC" },
    ],
  },
  {
    id: "admin",
    label: "Admin Portal",
    subtitle: "Slate & Powder Blue",
    darkSubtitle: "Dark Slate & Powder Blue",
    swatches: [
      { name: "Background", hex: "#F4F7FB" },
      { name: "Surface", hex: "#FFFFFF" },
      { name: "Primary Soft", hex: "#E5EDF7" },
      { name: "Border", hex: "#D0DFEF" },
      { name: "Primary Accent", hex: "#7195C2" },
      { name: "Primary Action", hex: "#42658F" },
      { name: "Text Primary", hex: "#25374D" },
    ],
    darkSwatches: [
      { name: "Background", hex: "#141A23" },
      { name: "Surface", hex: "#1C2531" },
      { name: "Elevated", hex: "#263242" },
      { name: "Border", hex: "#36465A" },
      { name: "Primary Accent", hex: "#A0BDE3" },
      { name: "Primary Action", hex: "#8EAFD9" },
      { name: "Text Primary", hex: "#EAF0F8" },
    ],
  },
];

const SEMANTIC_TOKENS = [
  { name: "Success", bg: "#E8F3EC", fg: "#286749", darkBg: "#1D382A", darkFg: "#9AD6B0", icon: CheckCircle2, sample: "Hoàn thành đánh giá" },
  { name: "Warning", bg: "#FFF4DF", fg: "#8A5A17", darkBg: "#3B3020", darkFg: "#E8C47D", icon: AlertTriangle, sample: "Cần bổ sung hồ sơ" },
  { name: "Error", bg: "#FCEBEC", fg: "#A63D48", darkBg: "#40262C", darkFg: "#F0A4AD", icon: ShieldAlert, sample: "Không thể kết nối máy chủ" },
  { name: "Information", bg: "#EAF1FC", fg: "#345D96", darkBg: "#23354D", darkFg: "#A6C7F5", icon: Info, sample: "Đang chờ duyệt" },
  { name: "Neutral", bg: "#F0F2F5", fg: "#525D6D", darkBg: "#2B3039", darkFg: "#BEC6D3", icon: Sparkles, sample: "Bản nháp / Chưa bắt đầu" },
];

export default function DesignSystemPreviewPage() {
  const [activeTheme, setActiveTheme] = useState("user");
  const [interviewState, setInterviewState] = useState("listening");
  const [colorMode, setColorMode] = useState(getStoredTheme);
  useEffect(() => subscribeTheme((resolved) => setColorMode(resolved)), []);
  const isDark = colorMode === "dark";
  const activeMeta = THEMES.find((t) => t.id === activeTheme) || THEMES[1];
  const activeSwatches = isDark ? activeMeta.darkSwatches : activeMeta.swatches;

  return (
    <div
      data-theme={activeTheme}
      className={`min-h-screen bg-[var(--background)] text-[var(--text-primary)] transition-colors duration-200 theme-${activeTheme}`}
    >
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--header-background)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
            >
              <ArrowLeft size={14} /> Trang chủ
            </Link>
            <div className="flex items-center gap-2">
              <Palette size={18} className="text-[var(--primary)]" />
              <h1 className="text-base font-extrabold tracking-tight">
                AI Job Interview — Design System Preview
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-1">
              {THEMES.map((theme) => {
                const active = activeTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setActiveTheme(theme.id)}
                    className={`cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {theme.label}
                  </button>
                );
              })}
            </div>
            <ThemeToggleButton compact />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        {/* 1. Active Role Theme Swatches */}
        <SectionCard
          title={`${activeMeta.label} — ${isDark ? activeMeta.darkSubtitle : activeMeta.subtitle} (${isDark ? "Dark Mode" : "Light Mode"})`}
          subtitle="Bảng màu chủ đạo phân tách theo vai trò và chế độ hiển thị"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            {activeSwatches.map((swatch) => (
              <div
                key={swatch.name}
                className="overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface)]"
              >
                <div className="h-16 w-full border-b border-[var(--border)]" style={{ background: swatch.hex }} />
                <div className="p-3">
                  <div className="text-xs font-bold text-[var(--text-primary)]">{swatch.name}</div>
                  <div className="mt-0.5 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                    {swatch.hex}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* 2. Global Semantic Color System */}
        <SectionCard
          title={`Global Semantic Color System (${isDark ? "Dark Mode" : "Light Mode"})`}
          subtitle="Hệ thống màu nghiệp vụ dùng chung, độc lập với màu chủ đạo từng vai trò"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {SEMANTIC_TOKENS.map((item) => {
              const Icon = item.icon;
              const bg = isDark ? item.darkBg : item.bg;
              const fg = isDark ? item.darkFg : item.fg;
              return (
                <div
                  key={item.name}
                  className="rounded-[12px] border border-[var(--border)] p-4"
                  style={{ background: bg, color: fg }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider">{item.name}</span>
                    <Icon size={17} />
                  </div>
                  <p className="mt-2 text-sm font-bold">{item.sample}</p>
                  <div className="mt-3 font-mono text-[11px] opacity-85">
                    BG {bg} · FG {fg}
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* 3. Interactive Components, Typography & States */}
        <div className="grid gap-6 lg:grid-cols-12">
          <SectionCard title="Buttons, Inputs & Badges" className="lg:col-span-6">
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2.5">
                <Button variant="primary">Primary Action</Button>
                <Button variant="secondary">Secondary Soft</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="danger">Danger</Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input type="text" className="ds-input pl-9" placeholder="Tìm kiếm dữ liệu..." readOnly />
                </div>
                <select className="ds-input" defaultValue="opt1">
                  <option value="opt1">Lọc theo trạng thái</option>
                  <option value="opt2">Đang xử lý</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status="completed">Hoàn thành</StatusBadge>
                <StatusBadge status="reviewing">Đang đánh giá</StatusBadge>
                <StatusBadge status="pending">Chờ xử lý</StatusBadge>
                <StatusBadge status="failed">Thất bại</StatusBadge>
                <StatusBadge status="draft">Bản nháp</StatusBadge>
                <RoleBadge role={activeTheme === "landing" ? "user" : activeTheme} />
              </div>

              <div className="space-y-2.5">
                <FeedbackBanner tone="success" compact message="Thao tác đã hoàn tất thành công." />
                <FeedbackBanner tone="error" compact message="Không thể thực hiện yêu cầu, vui lòng kiểm tra lại." />
              </div>
            </div>
          </SectionCard>

          {/* 4. Chart Palette & Neutral Interview Studio States */}
          <SectionCard title="Chart Palette & Neutral Interview States" className="lg:col-span-6">
            <div className="space-y-5">
              <div className="space-y-2.5">
                <div className="flex justify-between text-xs font-bold text-[var(--text-secondary)]">
                  <span>Phân bổ theo bảng màu Role ({activeMeta.label})</span>
                  <span>100%</span>
                </div>
                <div className="flex h-3.5 w-full overflow-hidden rounded-full gap-0.5 bg-[var(--surface-secondary)]">
                  <div className="w-[38%]" style={{ background: "var(--chart-1)" }} />
                  <div className="w-[28%]" style={{ background: "var(--chart-2)" }} />
                  <div className="w-[20%]" style={{ background: "var(--chart-3)" }} />
                  <div className="w-[14%]" style={{ background: "var(--chart-4)" }} />
                </div>
              </div>

              <div className="interview-studio-neutral rounded-[14px] border border-[var(--studio-border)] bg-[var(--studio-bg)] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--studio-text)]">
                    Phòng phỏng vấn trung tính (3D / Live)
                  </span>
                  <div className="flex gap-1.5">
                    {[
                      { id: "listening", label: "Listening", icon: Mic },
                      { id: "thinking", label: "Thinking", icon: Bot },
                      { id: "speaking", label: "Speaking", icon: Volume2 },
                    ].map((st) => {
                      const Icon = st.icon;
                      const active = interviewState === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setInterviewState(st.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                            active
                              ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                              : "border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-muted)]"
                          }`}
                        >
                          <Icon size={12} /> {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-[10px] border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3 text-xs font-medium text-[var(--studio-text)]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--primary)] animate-pulse" />
                  <span>
                    {interviewState === "listening"
                      ? "Đang lắng nghe câu trả lời của ứng viên..."
                      : interviewState === "thinking"
                        ? "AI đang phân tích nội dung vừa ghi nhận..."
                        : "Người phỏng vấn AI đang đặt câu hỏi tiếp theo..."}
                  </span>
                </div>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* 5. Data Table, Skeleton & Empty State */}
        <div className="grid gap-6 lg:grid-cols-12">
          <SectionCard title="Data Table (High-Density Preview)" className="lg:col-span-7">
            <DataTable
              columns={[
                { key: "code", label: "Mã phiên" },
                { key: "role", label: "Vị trí" },
                { key: "status", label: "Trạng thái" },
                { key: "score", label: "Điểm", className: "text-right" },
              ]}
            >
              <tr>
                <td className="font-mono text-xs font-bold text-[var(--primary)]">#INT-104</td>
                <td className="font-semibold">Frontend Engineer</td>
                <td>
                  <StatusBadge status="completed">Hoàn tất</StatusBadge>
                </td>
                <td className="text-right font-bold">86/100</td>
              </tr>
              <tr>
                <td className="font-mono text-xs font-bold text-[var(--primary)]">#INT-105</td>
                <td className="font-semibold">Product Analyst</td>
                <td>
                  <StatusBadge status="reviewing">Đang đánh giá</StatusBadge>
                </td>
                <td className="text-right font-bold">—</td>
              </tr>
            </DataTable>
          </SectionCard>

          <SectionCard title="Skeleton & Empty State" className="lg:col-span-5">
            <div className="space-y-4">
              <div className="space-y-2 rounded-[12px] border border-[var(--border)] p-4">
                <Skeleton height={16} width="55%" />
                <Skeleton height={12} width="85%" />
              </div>
              <EmptyState title="Chưa có dữ liệu hiển thị" className="!py-5" />
            </div>
          </SectionCard>
        </div>
      </main>
    </div>
  );
}
