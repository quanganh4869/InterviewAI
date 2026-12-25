import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, ArrowRight } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

const NAV_LINKS = [
  { label: "Quy trình", href: "#demo" },
  { label: "Phân tích STAR", href: "#star" },
  { label: "Đối chiếu JD", href: "#jd" },
  { label: "Báo cáo", href: "#report" },
  { label: "Câu hỏi", href: "#faq" },
];

export default function LandingNavbar({ onStart, onLogin }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleStartAction = () => {
    if (onStart) {
      onStart();
    } else {
      window.location.href = `${API_BASE_URL}/v1_0/auth/login/google`;
    }
  };

  const handleLoginAction = () => {
    if (onLogin) {
      onLogin();
    } else {
      navigate("/login");
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 h-16 transition-all duration-150 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs"
          : "bg-white border-b border-slate-200/70"
      }`}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-slate-900 group focus:outline-hidden"
          aria-label="Interview AI"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 font-display font-bold text-white shadow-xs">
            <span className="text-[11px] font-mono tracking-tighter">AI</span>
          </div>
          <span className="font-display text-sm font-bold tracking-tight text-slate-900">
            Interview AI
          </span>
        </Link>

        {/* Center / Right Links */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Điều hướng chính">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 hover:bg-slate-50"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Auth & Primary CTA */}
        <div className="hidden items-center gap-3 sm:flex">
          <button
            type="button"
            onClick={handleLoginAction}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors px-2.5 py-1.5"
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={handleStartAction}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-blue-600 px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 active:bg-blue-800 focus:outline-hidden"
          >
            <span>Bắt đầu phỏng vấn</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={handleStartAction}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Bắt đầu
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-slate-600 hover:text-slate-900"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-5 py-4 space-y-3 sm:hidden shadow-lg">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-slate-700 hover:text-slate-900"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLoginAction();
              }}
              className="w-full text-left py-1 text-sm font-medium text-slate-700"
            >
              Đăng nhập
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
