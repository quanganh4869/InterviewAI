import {
  Activity,
  Bookmark,
  BriefcaseBusiness,
  ClipboardList,
  Cpu,
  FileText,
  FolderKanban,
  HelpCircle,
  History,
  Kanban,
  Layers,
  LayoutDashboard,
  Link2,
  Mail,
  ScrollText,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UsersRound,
  Video,
} from "lucide-react";

/**
 * Centralized Role-Based Navigation Registry
 * Single Source of Truth for Sidebar, Header titles, and Ctrl+K Command Palette.
 * Every entry maps to a real, functional route protected by RequireAuth.
 */

export function normalizeRoleKey(role) {
  const normalized = String(role || "").toLowerCase();
  if (normalized.includes("admin")) return "admin";
  if (normalized.includes("hr") || normalized.includes("recruiter")) return "hr";
  return "user";
}

export const WORKSPACE_META = {
  user: { label: "Chuẩn bị phỏng vấn", homePath: "/dashboard" },
  hr: { label: "Không gian tuyển dụng", homePath: "/dashboard" },
  admin: { label: "Quản trị hệ thống", homePath: "/dashboard" },
};

export const NAVIGATION_REGISTRY = {
  user: [
    {
      id: "user-overview",
      title: "Tổng quan",
      collapsible: false,
      items: [
        { path: "/dashboard", label: "Trang chủ", icon: LayoutDashboard, keywords: ["home", "tong quan"] },
      ],
    },
    {
      id: "user-interview",
      title: "Phỏng vấn",
      collapsible: true,
      items: [
        { path: "/luyen-phong-van", label: "Luyện phỏng vấn", icon: Video, keywords: ["nganh nghe", "practice", "ai"] },
        { path: "/dashboard?screen=interviewHistory", label: "Lịch sử phỏng vấn", icon: History, keywords: ["ket qua", "history"] },
      ],
    },
    {
      id: "user-career",
      title: "Nghề nghiệp",
      collapsible: true,
      items: [
        { path: "/viec-lam", label: "Tìm việc làm", icon: BriefcaseBusiness, keywords: ["jobs", "ung tuyen"] },
        { path: "/viec-lam-da-luu", label: "Việc làm đã lưu", icon: Bookmark, keywords: ["saved", "bookmark"] },
      ],
    },
    {
      id: "user-growth",
      title: "Phát triển cá nhân",
      collapsible: true,
      items: [
        { path: "/dashboard?screen=profileCv", label: "Hồ sơ CV", icon: FolderKanban, keywords: ["cv", "tai lieu"] },
        { path: "/ho-so-nang-luc", label: "Hồ sơ năng lực", icon: UserCheck, keywords: ["skills", "profile", "ky nang"] },
      ],
    },
    {
      id: "user-account",
      title: "Tài khoản",
      collapsible: true,
      items: [
        { path: "/dashboard?screen=servicePlans", label: "Gói dịch vụ", icon: Sparkles, keywords: ["plan", "pro", "ultra"] },
        { path: "/thong-tin-nguoi-dung", label: "Cài đặt", icon: Settings, keywords: ["account", "ca nhan"] },
        { path: "/faq", label: "Trợ giúp", icon: HelpCircle, keywords: ["help", "faq", "ho tro"] },
      ],
    },
  ],

  hr: [
    {
      id: "hr-overview",
      title: "Tổng quan",
      collapsible: false,
      items: [
        { path: "/dashboard", label: "Tổng quan tuyển dụng", icon: LayoutDashboard, keywords: ["home", "tong quan"] },
      ],
    },
    {
      id: "hr-recruitment",
      title: "Tuyển dụng",
      collapsible: true,
      items: [
        { path: "/dashboard?screen=profileCv", label: "Tin tuyển dụng & JD", icon: FileText, keywords: ["jd", "job posting"] },
        { path: "/hr/external-links", label: "Liên kết bài đăng", icon: Link2, keywords: ["facebook", "linkedin", "itviec", "topcv", "link test", "social"] },
        { path: "/dashboard?screen=insights", label: "Ứng viên", icon: UsersRound, keywords: ["candidates", "ho so"] },
        { path: "/hr/pipeline", label: "Quy trình tuyển dụng", icon: Kanban, keywords: ["pipeline", "kanban", "giai doan"] },
      ],
    },
    {
      id: "hr-interview",
      title: "Phỏng vấn",
      collapsible: true,
      items: [
        { path: "/dashboard?screen=interviewHistory", label: "Phiên phỏng vấn", icon: History, keywords: ["sessions", "ket qua"] },
      ],
    },
    {
      id: "hr-company",
      title: "Doanh nghiệp",
      collapsible: true,
      items: [
        { path: "/hr/email-templates", label: "Mẫu email", icon: Mail, keywords: ["email", "thu moi"] },
        { path: "/thong-tin-nguoi-dung", label: "Cài đặt tài khoản", icon: Settings, keywords: ["settings", "account"] },
        { path: "/faq", label: "Trợ giúp", icon: HelpCircle, keywords: ["help", "faq"] },
      ],
    },
  ],

  admin: [
    {
      id: "admin-overview",
      title: "Tổng quan",
      collapsible: false,
      items: [
        { path: "/dashboard", label: "Tổng quan hệ thống", icon: LayoutDashboard, keywords: ["overview", "system"] },
      ],
    },
    {
      id: "admin-observability",
      title: "Giám sát & Nhật ký",
      collapsible: true,
      items: [
        { path: "/admin/ai-engine", label: "InterviewLM AI Center", icon: Cpu, keywords: ["ai", "llm", "qwen", "qlora", "training", "dataset", "rag", "cache", "eval"] },
        { path: "/admin/observability", label: "Giám sát API & Tài nguyên", icon: Activity, keywords: ["api", "latency", "cpu", "ram", "maintenance", "flags"] },
        { path: "/admin/logs", label: "Log Explorer", icon: ScrollText, keywords: ["logs", "request id", "error", "trace"] },
      ],
    },
    {
      id: "admin-security",
      title: "Bảo mật & Kiểm soát",
      collapsible: true,
      items: [
        { path: "/admin/security/ips", label: "Quản lý IP & Truy cập", icon: ShieldAlert, keywords: ["ip", "cidr", "block", "allowlist", "denylist", "firewall"] },
        { path: "/admin/audit-logs", label: "Nhật ký quản trị (Audit)", icon: ClipboardList, keywords: ["audit", "history", "admin actions"] },
      ],
    },
    {
      id: "admin-system",
      title: "Quản lý hệ thống",
      collapsible: true,
      items: [
        { path: "/admin/users", label: "Người dùng", icon: ShieldCheck, keywords: ["users", "role", "phan quyen"] },
        { path: "/admin/documents", label: "Tài liệu CV & JD", icon: FolderKanban, keywords: ["documents", "cv", "jd"] },
        { path: "/admin/industries", label: "Danh mục ngành nghề", icon: Layers, keywords: ["taxonomy", "nganh nghe", "vi tri"] },
      ],
    },
    {
      id: "admin-ops",
      title: "AI & Dịch vụ",
      collapsible: true,
      items: [
        { path: "/admin/interviews", label: "Phiên phỏng vấn", icon: Video, keywords: ["interviews", "sessions", "ai"] },
        { path: "/admin/plans", label: "Gói dịch vụ", icon: Sparkles, keywords: ["plans", "quota", "free", "pro"] },
        { path: "/thong-tin-nguoi-dung", label: "Tài khoản quản trị", icon: Settings, keywords: ["settings", "account"] },
      ],
    },
  ],
};

export function getNavigationGroupsForRole(role) {
  const key = normalizeRoleKey(role);
  return NAVIGATION_REGISTRY[key] || NAVIGATION_REGISTRY.user;
}

export function getFlatNavigationForRole(role) {
  return getNavigationGroupsForRole(role).flatMap((group) =>
    group.items.map((item) => ({ ...item, groupId: group.id, groupTitle: group.title }))
  );
}

export function isNavItemActive(itemPath, location) {
  const currentPath = location?.pathname || "/";
  const currentParams = new URLSearchParams(location?.search || "");
  const [targetPath, targetQuery = ""] = String(itemPath || "").split("?");

  if (
    targetPath === "/viec-lam" &&
    (currentPath === "/viec-lam" ||
      currentPath.startsWith("/viec-lam/") ||
      currentPath.startsWith("/bao-cao-cv-jd/"))
  ) {
    return true;
  }

  if (
    targetPath === "/luyen-phong-van" &&
    (currentPath === "/luyen-phong-van" || currentPath.startsWith("/luyen-tap/"))
  ) {
    return true;
  }

  const targetParams = new URLSearchParams(targetQuery);
  const targetScreen = targetParams.get("screen");
  if (currentPath.startsWith("/dashboard/candidates") && targetScreen === "insights") {
    return true;
  }

  if (targetPath !== currentPath) return false;
  if (!targetQuery && targetPath.startsWith("/admin")) return true;

  const currentScreen = currentParams.get("screen") || "overview";
  if (!targetScreen) return currentScreen === "overview";
  return currentScreen === targetScreen;
}

export function searchNavigationForRole(role, query) {
  const items = getFlatNavigationForRole(role);
  const q = String(query || "").trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) => {
    const hay = `${item.label} ${item.groupTitle} ${(item.keywords || []).join(" ")} ${item.path}`.toLowerCase();
    return hay.includes(q);
  });
}
