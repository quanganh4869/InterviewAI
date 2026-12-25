import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Sparkles, Target, ArrowRight } from "lucide-react";

const STAR_PILLARS = [
  {
    key: "S",
    title: "Situation (Tình huống)",
    color: "blue",
    badgeBg: "bg-blue-100 text-blue-800 border-blue-200",
    cardBg: "bg-blue-50/60 border-blue-200",
    text: "Khi hệ thống hiển thị bảng dữ liệu 10,000 sản phẩm, giao diện bị đơ giật nghiêm trọng trên thiết bị cấu hình thấp.",
    verdict: "Bối cảnh thực tế rõ ràng, xác định đúng vấn đề kỹ thuật.",
  },
  {
    key: "T",
    title: "Task (Thách thức)",
    color: "amber",
    badgeBg: "bg-amber-100 text-amber-800 border-amber-200",
    cardBg: "bg-amber-50/60 border-amber-200",
    text: "Tôi cần đảm bảo thời gian render dưới 50ms và khung hình ổn định 60fps mà không được thay đổi API backend.",
    verdict: "Mục tiêu cụ thể, có ràng buộc kỹ thuật rõ ràng.",
  },
  {
    key: "A",
    title: "Action (Hành động)",
    color: "indigo",
    badgeBg: "bg-indigo-100 text-indigo-800 border-indigo-200",
    cardBg: "bg-indigo-50/60 border-indigo-200",
    text: "Tôi áp dụng Virtual Scrolling để chỉ render DOM trong viewport, đồng thời chuyển tác vụ lọc và sắp xếp sang Web Workers.",
    verdict: "Giải pháp kiến trúc chính xác, thể hiện năng lực chuyên sâu.",
  },
  {
    key: "R",
    title: "Result (Kết quả)",
    color: "emerald",
    badgeBg: "bg-emerald-100 text-emerald-800 border-emerald-200",
    cardBg: "bg-emerald-50/60 border-emerald-200",
    text: "Thời gian render giảm từ 2.4 giây xuống 16ms, RAM tiết kiệm 60% và người dùng cuộn mượt mà không drop frame.",
    verdict: "Có số liệu đo lường định lượng thuyết phục (2.4s -> 16ms).",
  },
];

export default function StarAnalysisSection() {
  const [activeHighlight, setActiveHighlight] = useState(null);

  return (
    <section id="star-analysis" className="py-20 lg:py-28 bg-slate-50/60 border-b border-slate-200">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600 block mb-2 font-mono">
            PHÂN TÍCH STAR CHUYÊN SÂU
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Giải mã cấu trúc lập luận trong từng câu trả lời
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Thay vì chấm điểm chung chung, hệ thống bóc tách chính xác 4 thành phần Situation, Task, Action và Result để kiểm chứng tính xác thực của kinh nghiệm.
          </p>
        </div>

        {/* Visual Showcase: Verbatim Answer with Interactive STAR Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Highlighted Verbatim Transcript (7 cols) */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span className="font-bold text-slate-900">
                  Câu trả lời nguyên văn của ứng viên
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                Nhấp vào từng đoạn để xem phân tích
              </span>
            </div>

            {/* Paragraph with inline highlight segments */}
            <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-slate-800">
              {STAR_PILLARS.map((item) => {
                const isSelected = activeHighlight === item.key;
                return (
                  <div
                    key={item.key}
                    onClick={() => setActiveHighlight(isSelected ? null : item.key)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected ? item.cardBg : "bg-white border-slate-200/80 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border font-mono ${item.badgeBg}`}>
                        {item.title}
                      </span>
                      {isSelected && (
                        <span className="text-[11px] text-blue-600 font-semibold">• Đang chọn</span>
                      )}
                    </div>
                    <p className="font-sans font-medium text-slate-900">
                      &ldquo;{item.text}&rdquo;
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Synthesis Verdict & Evidence Report (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-5">
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                BẢNG ĐỐI CHIẾU NĂNG LỰC
              </span>
              <span className="rounded bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[11px] font-bold border border-emerald-200">
                STAR Hoàn chỉnh 4/4
              </span>
            </div>

            <div className="space-y-3">
              {STAR_PILLARS.map((item) => (
                <div key={item.key} className="p-3 rounded-lg border border-slate-100 bg-slate-50/60 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-800">{item.title}</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                  <p className="text-[11px] text-slate-600 leading-normal">{item.verdict}</p>
                </div>
              ))}
            </div>

            {/* Overall evaluation note */}
            <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/50 text-xs space-y-1">
              <span className="font-bold text-blue-900 block">Đánh giá chung về câu trả lời:</span>
              <p className="text-slate-700 text-[11px] leading-relaxed">
                Ứng viên đạt yêu cầu chuyên môn cao, thể hiện tư duy kiến trúc và có số liệu thực nghiệm. Đủ cơ sở để xác nhận kỹ năng tối ưu hiệu năng frontend.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
