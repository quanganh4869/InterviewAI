import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useUser } from "../../features/UserContext";
import {
  WORKSPACE_META,
  getFlatNavigationForRole,
  getNavigationGroupsForRole,
  isNavItemActive,
  normalizeRoleKey,
} from "../../config/navigationRegistry";
import "./Sidebar.css";

const SIDEBAR_COLLAPSED_KEY = "aiia-sidebar-collapsed";
const SIDEBAR_GROUPS_KEY = "aiia-sidebar-groups";

// Legacy exports kept for backward compatibility with existing imports
export const MENU_BY_ROLE = {
  admin: getFlatNavigationForRole("admin"),
  hr: getFlatNavigationForRole("hr"),
  user: getFlatNavigationForRole("user"),
};

export const getRoleKey = normalizeRoleKey;
export const isNavPathActive = isNavItemActive;

function readCollapsedState() {
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

function readGroupStates() {
  try {
    const raw = window.localStorage.getItem(SIDEBAR_GROUPS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const Sidebar = () => {
  const location = useLocation();
  const { user } = useUser();
  const roleKey = normalizeRoleKey(user?.role);
  const menuGroups = getNavigationGroupsForRole(roleKey);
  const workspaceMeta = WORKSPACE_META[roleKey] || WORKSPACE_META.user;

  const [collapsed, setCollapsed] = useState(readCollapsedState);
  const [groupOpenMap, setGroupOpenMap] = useState(readGroupStates);

  // Auto-expand the group containing the active route
  useEffect(() => {
    const activeGroup = menuGroups.find((g) =>
      g.items.some((item) => isNavItemActive(item.path, location))
    );
    if (activeGroup && groupOpenMap[activeGroup.id] === false) {
      setGroupOpenMap((prev) => {
        const next = { ...prev, [activeGroup.id]: true };
        try {
          window.localStorage.setItem(SIDEBAR_GROUPS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
  }, [location.pathname, location.search, roleKey]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleGroup = (groupId) => {
    setGroupOpenMap((prev) => {
      const current = prev[groupId] !== false;
      const next = { ...prev, [groupId]: !current };
      try {
        window.localStorage.setItem(SIDEBAR_GROUPS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <aside
      className={`sidebar-modern role-${roleKey} ${collapsed ? "is-collapsed" : ""}`}
      aria-label="Thanh điều hướng"
    >
      <div className="sidebar-header">
        <Link
          to={workspaceMeta.homePath}
          className="brand-link"
          title={collapsed ? `Interview AI — ${workspaceMeta.label}` : undefined}
        >
          <div className="brand-logo" aria-hidden="true">
            AI
          </div>
          {!collapsed && (
            <div className="brand-text-group">
              <span className="brand-name">Interview AI</span>
              <span className="brand-workspace-label">{workspaceMeta.label}</span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={toggleCollapsed}
          className="sidebar-collapse-btn"
          aria-label={collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
          title={collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="Điều hướng chính">
        {menuGroups.map((group) => {
          const isOpen = collapsed || !group.collapsible || groupOpenMap[group.id] !== false;
          return (
            <div key={group.id} className="sidebar-group">
              {!collapsed && (
                group.collapsible ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="sidebar-group-toggle"
                    aria-expanded={isOpen}
                  >
                    <span className="sidebar-group-title">{group.title}</span>
                    {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                  </button>
                ) : (
                  <span className="sidebar-group-title static">{group.title}</span>
                )
              )}

              {isOpen && (
                <div className="sidebar-group-items">
                  {group.items.map((item) => {
                    const active = isNavItemActive(item.path, location);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-item ${active ? "active" : ""}`}
                        title={collapsed ? item.label : undefined}
                        aria-current={active ? "page" : undefined}
                      >
                        <Icon className="nav-icon" size={18} />
                        {!collapsed && <span className="nav-label">{item.label}</span>}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
