import React from "react";
import { Check, AlertCircle } from "lucide-react";

export default function MatchingSection() {
  return (
    <section id="matching" className="border-b border-slate-200 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: UI Preview CV/JD Matching (6 cols) */}
          <div className="lg:col-span-6">
            <div className="rounded-lg border border-slate-200 bg-white shadow-xs">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
                <span className="text-xs font-semibold text-slate-700">
                  Báo cáo đối soát hồ sơ CV & JD
                </span>
                <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                  Phù hợp: 88%
                </span>
              </div>

              {/* Body */}
              <div className="p-5 space-y-4 text-xs">
                {/* Basic Meta */}
                <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Hồ sơ ứng viên</span>
                    <p className="mt-0.5 font-bold text-slate-900 truncate">CV_NguyenHoangNam.pdf</p>
                    <span className="text-[11px] text-slate-500">5 năm kinh nghiệm</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Vị trí đối chiếu</span>
                    <p className="mt-0.5 font-bold text-slate-900 truncate">Senior Frontend Engineer</p>
                    <span className="text-[11px] text-slate-500">Mức độ yêu cầu: Cao</span>
                  </div>
                </div>

                {/* Matched Skills */}
                <div>
                  <div className="flex items-center gap-1.5 text-slate-700 font-semibold mb-2">
                    <Check size={14} className="text-emerald-600" />
                    <span>Kỹ năng đã đáp ứng (Matched Skills)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["React 18+", "TypeScript", "State Management", "Webpack/Vite", "REST & GraphQL", "CSS Architecture"].map((skill) => (
                      <span
                        key={skill}
                        className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing / Needs Review */}
                <div>
                  <div className="flex items-center gap-1.5 text-slate-700 font-semibold mb-2">
                    <AlertCircle size={14} className="text-amber-600" />
                    <span>Nội dung cần làm rõ khi phỏng vấn (Needs Review)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["Kiến trúc Micro-frontends", "Tối ưu Core Web Vitals trên Production", "CI/CD Deployment"].map((skill) => (
                      <span
                        key={skill}
                        className="rounded border border-amber-200 bg-amber-50/60 px-2 py-0.5 text-[11px] font-medium text-amber-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Summary note */}
                <div className="rounded border border-slate-100 bg-slate-50/60 p-2.5 text-[11px] text-slate-600 leading-relaxed">
                  Ứng viên có nền tảng vững chắc về Frontend Core. Bộ câu hỏi phỏng vấn sẽ tập trung đào sâu về giải pháp tối ưu hiệu năng và thiết kế hệ thống quy mô lớn.
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Narrative & Key Points (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
              ĐỐI SOÁT HỒ SƠ
            </span>

            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Đối chiếu hồ sơ trước khi bước vào phỏng vấn.
            </h2>

            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Hệ thống phân tích ngữ nghĩa giữa kinh nghiệm thực tế trong CV và từng tiêu chuẩn của bản mô tả công việc (JD), giúp ứng viên nhận diện thế mạnh và những điểm cần làm rõ trước khi trả lời.
            </p>

            {/* Supporting points text list */}
            <div className="pt-2 space-y-3 text-xs text-slate-700">
              <div className="border-l-2 border-slate-300 pl-3">
                <strong className="block text-slate-900">Kỹ năng cốt lõi & Công nghệ</strong>
                <span className="text-slate-500">Nhận diện chính xác các công cụ, thư viện và ngôn ngữ đã được kiểm chứng qua dự án.</span>
              </div>
              <div className="border-l-2 border-slate-300 pl-3">
                <strong className="block text-slate-900">Kinh nghiệm thực chiến</strong>
                <span className="text-slate-500">Đối chiếu mức độ phức tạp của các dự án đã làm với quy mô yêu cầu của vị trí tuyển dụng.</span>
              </div>
              <div className="border-l-2 border-slate-300 pl-3">
                <strong className="block text-slate-900">Lỗ hổng kiến thức cần chuẩn bị</strong>
                <span className="text-slate-500">Chỉ ra các yêu cầu trong JD mà hồ sơ chưa nêu rõ để ứng viên chủ động chuẩn bị dẫn chứng.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
