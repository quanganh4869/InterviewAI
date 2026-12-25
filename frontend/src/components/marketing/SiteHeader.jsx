import {demoEnabled} from "../../api/demo";
import { useState } from "react";
import { Menu, X, ArrowRight } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { API_BASE_URL } from "../../config/api";

const navItems = [
  { label: "Sản phẩm", to: "/san-pham" },
  { label: "Bảng giá", to: "/bang-gia" },
  { label: "FAQ", to: "/faq" },
];

export default function SiteHeader({ showNav = true }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogin = () => {
    window.location.href = demoEnabled ? "/login" : `${API_BASE_URL}/v1_0/auth/login/google`;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DBCE] bg-[#F9F7F3]/95 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 transition opacity-95 hover:opacity-100"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#555DA8] font-bold text-white shadow-xs">
            <span className="text-xs font-mono tracking-tighter">AI</span>
          </div>
          <div className="flex flex-col">
            <span className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              Interview AI
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        {showNav ? (
          <nav className="hidden items-center gap-7 md:flex" aria-label="Điều hướng chính">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-xs font-semibold tracking-wide transition-colors ${
                    isActive
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        ) : (
          <div />
        )}

        {/* Right CTA Actions */}
        <div className="hidden items-center gap-3 sm:flex">
          <button
            type="button"
            onClick={handleLogin}
            className="rounded-md px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={handleLogin}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#555DA8] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#464D94]"
          >
            <span>Bắt đầu ngay</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 sm:hidden"
          aria-label={isMobileMenuOpen ? "Đóng điều hướng" : "Mở điều hướng"}
        >
          {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 sm:hidden">
          {showNav && (
            <nav className="flex flex-col gap-2 mb-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2 text-xs font-semibold transition ${
                      isActive
                        ? "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}
          <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleLogin();
              }}
              className="w-full rounded-md border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleLogin();
              }}
              className="w-full rounded-md bg-blue-600 py-2 text-center text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
            >
              Bắt đầu ngay
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
