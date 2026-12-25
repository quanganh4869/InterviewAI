import React from "react";
import { Check, AlertCircle, ArrowRight, FileText, ArrowLeftRight } from "lucide-react";

export default function VisualMatchSection() {
  return (
    <section id="visual-match" className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600 block mb-2 font-mono">
            ĐỐI SOÁT HỒ SƠ
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Tìm ra chính xác điểm mạnh và khoảng trống cần kiểm tra
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Hệ thống đối chiếu hồ sơ ứng viên với bản mô tả công việc, làm nổi bật các kỹ năng đã chứng minh và tự động tạo câu hỏi cho các yêu cầu còn thiếu.
          </p>
        </div>

        {/* Visual Split Stage: CV vs JD with visual mapping */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Candidate CV Profile */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                    CV
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">Hồ sơ ứng viên</h3>
                    <p className="text-[11px] text-slate-500">CV_NguyenHoangNam.pdf • 5 năm KN</p>
                  </div>
                </div>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-mono text-slate-600">
                  Đã bóc tách
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <span className="text-[10px] font-bold uppercase text-slate-400 block font-mono">
                  KỸ NĂNG GHI NHẬN TỪ HỒ SƠ
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 text-xs font-semibold">
                    React 19
                  </span>
                  <span className="rounded bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 text-xs font-semibold">
                    TypeScript
                  </span>
                  <span className="rounded bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 text-xs font-semibold">
                    Redux Toolkit
                  </span>
                  <span className="rounded bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 text-xs font-semibold">
                    Tailwind CSS
                  </span>
                  <span className="rounded bg-slate-100 text-slate-700 px-2.5 py-1 text-xs">
                    Webpack basics
                  </span>
                </div>
              </div>
            </div>

            {/* Middle Indicator */}
            <div className="lg:col-span-2 flex flex-col items-center justify-center py-2 text-center">
              <div className="h-10 w-10 rounded-full bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center my-auto">
                <ArrowLeftRight className="h-4 w-4" />
              </div>
              <span className="text-[11px] font-bold text-slate-600 mt-2">Đối soát ngữ nghĩa</span>
              <span className="text-sm font-extrabold text-blue-600 font-mono">88% Phù hợp</span>
            </div>

            {/* Right: Target JD Requirements */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                    JD
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">Yêu cầu tuyển dụng</h3>
                    <p className="text-[11px] text-slate-500">Shopee • Senior Frontend Engineer</p>
                  </div>
                </div>
                <span className="rounded bg-indigo-50 text-indigo-700 px-2 py-0.5 text-[10px] font-mono">
                  Mục tiêu đối chiếu
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <span className="text-[10px] font-bold uppercase text-slate-400 block font-mono">
                  YÊU CẦU TRỌNG TÂM CỦA VỊ TRÍ
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 text-xs font-semibold">
                    React & TypeScript chuyên sâu
                  </span>
                  <span className="rounded bg-amber-50 text-amber-900 border border-amber-300 px-2.5 py-1 text-xs font-semibold">
                    Micro-frontends & Module Federation
                  </span>
                  <span className="rounded bg-amber-50 text-amber-900 border border-amber-300 px-2.5 py-1 text-xs font-semibold">
                    Tối ưu Core Web Vitals (LCP, FID)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Direct Mapping Summary: What is Matched vs What is Targeted */}
          <div className="mt-6 pt-6 border-t border-slate-200/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Matched */}
            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-emerald-700 font-bold">
                <Check className="h-4 w-4" />
                <span>Kỹ năng đã được chứng minh qua dự án</span>
              </div>
              <p className="text-slate-600 leading-relaxed text-[11px]">
                Ứng viên có 5 năm làm việc với React và TypeScript quy mô lớn. Không cần dành quá nhiều thời gian phỏng vấn cho các câu hỏi lý thuyết cơ bản.
              </p>
            </div>

            {/* Verification Gaps -> Auto-generated Questions */}
            <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-2">
              <div className="flex items-center gap-2 text-amber-800 font-bold">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <span>Khoảng trống kỹ năng → Chuyển thành câu hỏi phỏng vấn</span>
              </div>
              <p className="text-amber-900 leading-relaxed text-[11px]">
                Hồ sơ chưa làm rõ kinh nghiệm xử lý Module Federation và tối ưu LCP. Hệ thống tự động tạo 2 câu hỏi tình huống chuyên sâu để kiểm tra năng lực này.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
