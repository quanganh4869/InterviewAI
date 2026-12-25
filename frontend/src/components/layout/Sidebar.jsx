import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BriefcaseBusiness,
  FileText,
  FolderKanban,
  History,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Video,
} from "lucide-react";
import { useUser } from "../../features/UserContext";
import "./Sidebar.css";

export const MENU_GROUPS_BY_ROLE = {
  admin: [
    {
      title: "Giám sát",
      items: [
        { path: "/dashboard", label: "Tổng quan hệ thống", icon: LayoutDashboard },
        { path: "/admin/interviews", label: "Phiên phỏng vấn", icon: Video },
      ],
    },
    {
      title: "Quản trị dữ liệu",
      items: [
        { path: "/admin/users", label: "Người dùng", icon: ShieldCheck },
        { path: "/admin/documents", label: "Hồ sơ & Mô tả công việc", icon: FolderKanban },
        { path: "/admin/plans", label: "Gói dịch vụ", icon: Sparkles },
      ],
    },
  ],
  hr: [
    {
      title: "Quy trình tuyển dụng",
      items: [
        { path: "/dashboard", label: "Tổng quan tuyển dụng", icon: LayoutDashboard },
        { path: "/dashboard?screen=profileCv", label: "Vị trí tuyển dụng", icon: FileText },
        { path: "/dashboard?screen=insights", label: "Danh sách ứng viên", icon: UsersRound },
        { path: "/dashboard?screen=interviewHistory", label: "Lịch sử phỏng vấn", icon: History },
      ],
    },
  ],
  user: [
    {
      title: "Chuẩn bị phỏng vấn",
      items: [
        { path: "/dashboard", label: "Trang chủ", icon: LayoutDashboard },
        { path: "/luyen-phong-van", label: "Luyện phỏng vấn", icon: Video },
        { path: "/viec-lam", label: "Việc làm & Ứng tuyển", icon: BriefcaseBusiness },
        { path: "/dashboard?screen=profileCv", label: "Hồ sơ nghề nghiệp", icon: FolderKanban },
      ],
    },
    {
      title: "Theo dõi tiến bộ",
      items: [
        { path: "/dashboard?screen=interviewHistory", label: "Kết quả phỏng vấn", icon: History },
        { path: "/dashboard?screen=servicePlans", label: "Gói dịch vụ", icon: Sparkles },
      ],
    },
  ],
};

export const MENU_BY_ROLE = {
  admin: MENU_GROUPS_BY_ROLE.admin.flatMap((g) => g.items),
  hr: MENU_GROUPS_BY_ROLE.hr.flatMap((g) => g.items),
  user: MENU_GROUPS_BY_ROLE.user.flatMap((g) => g.items),
};

export function getRoleKey(role) {
  const normalized = String(role || "").toLowerCase();
  if (normalized.includes("admin")) return "admin";
  if (normalized.includes("hr") || normalized.includes("recruiter")) return "hr";
  return "user";
}

export function isNavPathActive(path, location) {
  const currentPath = location.pathname;
  const currentParams = new URLSearchParams(location.search);
  const [itemPath, itemQuery = ""] = String(path).split("?");

  if (
    itemPath === "/viec-lam" &&
    (currentPath.startsWith("/viec-lam") ||
      currentPath.startsWith("/bao-cao-cv-jd") ||
      currentPath.startsWith("/luyen-tap"))
  ) {
    return true;
  }
  if (itemPath !== currentPath) return false;
  if (!itemQuery && itemPath.startsWith("/admin")) return true;

  const itemParams = new URLSearchParams(itemQuery);
  const itemScreen = itemParams.get("screen");
  if (currentPath.startsWith("/dashboard/candidates") && itemScreen === "insights") {
    return true;
  }
  const currentScreen = currentParams.get("screen") || "overview";
  if (!itemScreen) return currentScreen === "overview";
  return currentScreen === itemScreen;
}

const Sidebar = () => {
  const location = useLocation();
  const { user } = useUser();
  const roleKey = getRoleKey(user?.role);
  const menuGroups = MENU_GROUPS_BY_ROLE[roleKey] || MENU_GROUPS_BY_ROLE.user;
  const workspaceSubtitle =
    roleKey === "admin"
      ? "Quản trị hệ thống"
      : roleKey === "hr"
        ? "Không gian tuyển dụng"
        : "Chuẩn bị phỏng vấn";

  return (
    <aside className={`sidebar-modern role-${roleKey}`}>
      <div className="sidebar-header">
        <Link to="/dashboard" className="brand-link">
          <div className="brand-logo" aria-hidden="true">AI</div>
          <div className="brand-text-group">
            <span className="brand-name">Interview AI</span>
            <span className="brand-workspace-label">{workspaceSubtitle}</span>
          </div>
        </Link>
      </div>

      <nav className="sidebar-nav" aria-label="Điều hướng chính">
        {menuGroups.map((group) => (
          <div key={group.title} className="sidebar-group">
            <span className="sidebar-group-title">{group.title}</span>
            {group.items.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isNavPathActive(item.path, location) ? "active" : ""}`}
              >
                <item.icon className="nav-icon" size={18} />
                <span className="nav-label">{item.label}</span>
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
