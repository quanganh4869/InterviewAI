import {demoEnabled} from "../../api/demo";
import { Github, Linkedin, Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../../config/api";

const footerColumns = [
  {
    title: "Sản phẩm",
    links: [
      { label: "Mô phỏng phỏng vấn", to: "/san-pham" },
      { label: "Đối sánh CV - JD", to: "/san-pham" },
      { label: "Bảng điểm đánh giá", to: "/san-pham" },
      { label: "Bảng giá dịch vụ", to: "/bang-gia" },
    ],
  },
  {
    title: "Đối tượng",
    links: [
      { label: "Dành cho Ứng viên", to: "/san-pham" },
      { label: "Dành cho Nhà tuyển dụng", to: "/san-pham" },
      { label: "Câu hỏi thường gặp", to: "/faq" },
    ],
  },
  {
    title: "Chính sách",
    links: [
      { label: "Điều khoản sử dụng", to: "/faq" },
      { label: "Bảo mật thông tin CV", to: "/faq" },
      { label: "Liên hệ hỗ trợ", to: "/faq" },
    ],
  },
];

export default function SiteFooter() {
  const handleStart = () => {
    window.location.href = demoEnabled ? "/login" : `${API_BASE_URL}/v1_0/auth/login/google`;
  };

  return (
    <footer className="mt-20 border-t border-[#E5DBCE] bg-[#F0EBE3] text-[#4A4F5E] transition-colors dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 lg:px-8">
        {/* Pre-footer CTA banner */}
        <section className="mb-14 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Sẵn sàng cho buổi phỏng vấn tiếp theo?
              </h3>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Thực hành với các câu hỏi bám sát vị trí công việc, nhận nhận xét đa chiều và cải thiện phản xạ trả lời ngay hôm nay.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center justify-center rounded-md bg-[#555DA8] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#464D94]"
              >
                Bắt đầu luyện tập
              </button>
            </div>
          </div>
        </section>

        {/* Links grid */}
        <section className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#555DA8] font-bold text-white shadow-xs">
                <span className="text-[11px] font-mono">AI</span>
              </div>
              <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Interview AI
              </span>
            </div>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Nền tảng phỏng vấn giả lập và đánh giá năng lực ứng viên dựa trên chuẩn đối sánh hồ sơ CV và bản mô tả công việc (JD).
            </p>
            <div className="mt-4 space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <p className="flex items-center gap-2">
                <Mail size={13} className="text-slate-400" />
                <span>support@interviewai.io</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone size={13} className="text-slate-400" />
                <span>+84 28 7109 8899</span>
              </p>
            </div>
          </div>

          {footerColumns.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
                {col.title}
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* Bottom copyright */}
        <section className="mt-12 flex flex-col gap-4 border-t border-slate-200 pt-6 text-xs text-slate-400 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Interview AI. Bản quyền thuộc về đồ án tốt nghiệp.</p>
          <div className="flex items-center gap-3">
            <span className="text-slate-400">Hệ thống phỏng vấn AI thông minh</span>
          </div>
        </section>
      </div>
    </footer>
  );
}
