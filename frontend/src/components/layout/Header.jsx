import { demoEnabled, roles, chooseRole } from "../../api/demo";
import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, LogOut, Moon, Sun, User } from "lucide-react";
import { RoleBadge } from "../ui";
import { MENU_BY_ROLE, isNavPathActive } from "./Sidebar";
import { CommandPalette } from "./CommandPalette";
import { useUser } from "../../features/UserContext";
import { fetchNotifications, markAllNotificationsRead, markNotificationRead } from "../../api";
import { dispatchNotice } from "../../utils/notice";
import { getStoredTheme, subscribeTheme, toggleStoredTheme } from "../../utils/themeController";
import "./Header.css";

const SCREEN_TITLES = {
  overview: "Tổng quan",
  profileCv: "Tài liệu",
  jobMatch: "Việc làm",
  interviewHistory: "Lịch sử phỏng vấn",
  insights: "Ứng viên",
  candidateDetail: "Hồ sơ ứng viên",
  servicePlans: "Gói dịch vụ",
};

function getPageTitle(location, role) {
  const normalizedRole = String(role || "").toLowerCase();
  const isHr = normalizedRole.includes("hr") || normalizedRole.includes("recruiter");
  const isAdmin = normalizedRole.includes("admin");

  if (location.pathname === "/admin/users") return "Quản lý người dùng";
  if (location.pathname === "/admin/documents") return "Tài liệu CV & JD";
  if (location.pathname === "/admin/industries") return "Danh mục ngành nghề";
  if (location.pathname === "/admin/observability") return "Giám sát API & Tài nguyên";
  if (location.pathname === "/admin/ai-engine") return "InterviewLM — AI Administration Center";
  if (location.pathname === "/admin/security/ips") return "Quản lý IP & Truy cập";
  if (location.pathname === "/admin/logs") return "Log Explorer";
  if (location.pathname === "/admin/audit-logs") return "Nhật ký quản trị (Audit)";
  if (location.pathname === "/admin/interviews") return "Phiên phỏng vấn";
  if (location.pathname === "/admin/plans") return "Gói dịch vụ";
  if (location.pathname === "/hr/pipeline") return "Quy trình tuyển dụng";
  if (location.pathname === "/hr/external-links") return "Liên kết bài đăng tuyển dụng";
  if (location.pathname === "/hr/email-templates") return "Mẫu email tuyển dụng";
  if (location.pathname === "/viec-lam") return "Tìm việc làm";
  if (location.pathname === "/viec-lam-da-luu") return "Việc làm đã lưu";
  if (location.pathname === "/ho-so-nang-luc") return "Hồ sơ năng lực";
  if (location.pathname === "/faq") return "Trợ giúp & Câu hỏi thường gặp";
  if (location.pathname.includes("/so-sanh-cv")) return "Mức độ phù hợp với công việc";
  if (location.pathname.startsWith("/viec-lam/")) return "Chi tiết công việc";
  if (location.pathname.startsWith("/bao-cao-cv-jd/")) return "Phân tích mức độ phù hợp";
  if (location.pathname === "/luyen-phong-van") return "Luyện phỏng vấn cá nhân hóa";
  if (location.pathname === "/luyen-tap/tao-moi") return "Chuẩn bị buổi phỏng vấn";
  if (location.pathname.startsWith("/luyen-tap/")) return "Buổi phỏng vấn";
  if (location.pathname.startsWith("/dashboard/candidates/")) return "Hồ sơ ứng viên";
  if (location.pathname === "/thong-tin-nguoi-dung") return "Hồ sơ cá nhân";
  if (location.pathname === "/phong-van/so-sanh") return "So sánh ứng viên";

  const query = new URLSearchParams(location.search);
  const screen = query.get("screen") || "overview";
  if (screen === "overview") {
    if (isAdmin) return "Tổng quan hệ thống";
    if (isHr) return "Tổng quan tuyển dụng";
    return "Trang chủ";
  }
  if (screen === "profileCv") {
    if (isHr) return "Vị trí tuyển dụng";
    if (isAdmin) return "Hồ sơ & Mô tả công việc";
    return "Hồ sơ nghề nghiệp";
  }
  if (screen === "interviewHistory" && !isHr && !isAdmin) {
    return "Kết quả phỏng vấn";
  }
  if (screen === "jobMatch" && isHr) return "Danh sách ứng viên";
  return SCREEN_TITLES[screen] || "Tổng quan";
}

const Header = ({ layoutMode = "sidebar" }) => {
  const { user, logout } = useUser();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [theme, setTheme] = useState(getStoredTheme);
  const headerRightRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const normalizedRole = String(user?.role || "").toLowerCase();
  const canUseNotifications =
    normalizedRole.includes("hr") ||
    normalizedRole.includes("recruiter") ||
    normalizedRole.includes("admin");
  const isTopNav = layoutMode === "topnav";

  useEffect(() => subscribeTheme(setTheme), []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (headerRightRef.current && !headerRightRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const loadNotifications = React.useCallback(
    async ({ showPopup = false } = {}) => {
      if (!user?.id || !canUseNotifications) {
        setNotifications([]);
        setUnreadCount(0);
        return;
      }

      try {
        const data = await fetchNotifications({ limit: 10 });
        const items = data?.items || [];
        setNotifications(items);
        setUnreadCount(data?.unread_count || 0);

        const latestUnread = items.find((item) => !item.is_read);
        if (showPopup && latestUnread) {
          const popupKey = `aiia-notification-seen-${latestUnread.id}`;
          if (!window.sessionStorage.getItem(popupKey)) {
            window.sessionStorage.setItem(popupKey, "1");
            dispatchNotice({
              tone: "info",
              title: latestUnread.title,
              message: latestUnread.body || "Bạn có thông báo mới.",
            });
          }
        }
      } catch (error) {
        console.warn("Unable to load notifications:", error);
      }
    },
    [canUseNotifications, user?.id],
  );

  useEffect(() => {
    loadNotifications({ showPopup: true });
  }, [loadNotifications]);

  const handleToggleTheme = () => {
    setTheme(toggleStoredTheme());
  };

  const handleLogout = () => {
    setIsDropdownOpen(false);
    logout();
  };

  const handleOpenNotification = async (notification) => {
    setIsNotificationOpen(false);
    if (!notification.is_read) {
      try {
        await markNotificationRead({ notificationId: notification.id });
        loadNotifications();
      } catch (error) {
        console.warn("Unable to mark notification as read:", error);
      }
    }
    if (notification.link_url) {
      navigate(notification.link_url);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      await loadNotifications();
    } catch (error) {
      console.warn("Unable to mark notifications as read:", error);
    }
  };

  return (
    <header className={`header-modern ${isTopNav ? "header-topnav" : "header-sidebar"}`}>
      <div className={isTopNav ? "header-topnav-inner" : "header-sidebar-inner"}>
        <div className="header-left">
          {isTopNav ? (
            <Link to="/dashboard" className="topnav-brand">
              <span className="topnav-brand-logo">AI</span>
              <span className="topnav-brand-name">Interview AI</span>
            </Link>
          ) : (
            <h1 className="page-title">{getPageTitle(location, user?.role)}</h1>
          )}
        </div>

        {isTopNav ? (
          <nav className="topnav-pills" aria-label="Điều hướng ứng viên">
            {MENU_BY_ROLE.user.map((item) => {
              const active = isNavPathActive(item.path, location);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`topnav-pill ${active ? "active" : ""}`}
                >
                  <item.icon size={16} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        ) : null}

        <div className="header-right" ref={headerRightRef}>
          <CommandPalette />
          {demoEnabled && (
            <select
              className="demo-switch"
              aria-label="Chuyển vai trò"
              value={user?.role}
              onChange={(e) => chooseRole(e.target.value)}
            >
              {roles.map((r) => (
                <option key={r.role} value={r.role}>
                  {r.label}
                </option>
              ))}
              <option value="">Chuyển vai trò</option>
            </select>
          )}

          {canUseNotifications ? (
            <div className="notification-dropdown">
              <button
                className={`icon-btn ${isNotificationOpen ? "active" : ""}`}
                onClick={() => {
                  setIsNotificationOpen((value) => !value);
                  setIsDropdownOpen(false);
                  loadNotifications();
                }}
                title="Thông báo"
                aria-label="Thông báo"
                aria-expanded={isNotificationOpen}
              >
                <Bell size={18} />
                {unreadCount > 0 ? (
                  <span className="notification-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
                ) : null}
              </button>

              <div className={`notification-menu ${isNotificationOpen ? "is-open" : ""}`}>
                <div className="notification-menu-head">
                  <strong>Thông báo</strong>
                  {unreadCount > 0 ? (
                    <button type="button" onClick={handleMarkAllRead}>
                      Đánh dấu đã đọc
                    </button>
                  ) : null}
                </div>
                {notifications.length ? (
                  <div className="notification-list">
                    {notifications.map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        className={`notification-item ${notification.is_read ? "" : "unread"}`}
                        onClick={() => handleOpenNotification(notification)}
                      >
                        <span>{notification.title}</span>
                        {notification.body ? <p>{notification.body}</p> : null}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="notification-empty">Chưa có thông báo.</div>
                )}
              </div>
            </div>
          ) : null}

          <button
            className="icon-btn"
            onClick={handleToggleTheme}
            title="Đổi giao diện"
            aria-label="Đổi giao diện"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="user-dropdown">
            {user ? (
              <button
                type="button"
                className={`profile-trigger ${isDropdownOpen ? "active" : ""}`}
                onClick={() => {
                  setIsDropdownOpen((value) => !value);
                  setIsNotificationOpen(false);
                }}
                aria-expanded={isDropdownOpen}
              >
                <div className="user-avatar">
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.name || "Người dùng"}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span>{(user.name || user.email || "U").charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <div className="user-info-text">
                  <span className="user-name">{user.name || user.email || "Người dùng"}</span>
                </div>
              </button>
            ) : null}

            <div className={`dropdown-menu ${isDropdownOpen ? "is-open" : ""}`}>
              <Link
                to="/thong-tin-nguoi-dung"
                className="menu-item"
                onClick={() => setIsDropdownOpen(false)}
              >
                <User size={16} /> Hồ sơ cá nhân
              </Link>
              <button onClick={handleLogout} className="menu-item logout">
                <LogOut size={16} /> Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
