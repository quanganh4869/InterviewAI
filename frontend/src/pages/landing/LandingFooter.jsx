import React from "react";
import { Link } from "react-router-dom";

const FOOTER_LINKS = [
  { label: "Quy trình", href: "#demo" },
  { label: "Phân tích STAR", href: "#star" },
  { label: "Đối chiếu JD", href: "#jd" },
  { label: "Báo cáo", href: "#report" },
  { label: "Câu hỏi", href: "#faq" },
];

export default function LandingFooter() {
  return (
    <footer className="bg-white py-12 text-slate-500 text-xs">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-100">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2 text-slate-900 focus:outline-hidden"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 font-display font-bold text-white shadow-2xs">
              <span className="text-[10px] font-mono tracking-tighter">AI</span>
            </div>
            <span className="font-display text-sm font-bold tracking-tight text-slate-900">
              Interview AI
            </span>
          </Link>

          {/* Links */}
          <nav className="flex flex-wrap items-center gap-4 sm:gap-6">
            {FOOTER_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-slate-600 hover:text-slate-900 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© 2026 Interview AI. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-slate-600 transition-colors">
              Đăng nhập tài khoản
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
