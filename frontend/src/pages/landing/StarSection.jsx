import React from "react";
import { Info } from "lucide-react";

const STAR_ITEMS = [
  {
    letter: "S",
    title: "S — Bối cảnh",
    colorBadge: "bg-blue-100 text-blue-800 border-blue-200",
    quote: "Quý trước, đợt ra mắt tính năng thanh toán mới bị chậm hai tuần so với kế hoạch vì nhóm QA thiếu người.",
    note: "Nêu rõ thời điểm, phạm vi và nguyên nhân của vấn đề.",
  },
  {
    letter: "T",
    title: "T — Nhiệm vụ",
    colorBadge: "bg-amber-100 text-amber-800 border-amber-200",
    quote: "Tôi được giao điều phối lại lịch phát hành mà không bỏ bớt các kiểm thử bảo mật.",
    note: "Xác định trách nhiệm cá nhân và ràng buộc cần giữ.",
  },
  {
    letter: "A",
    title: "A — Hành động",
    colorBadge: "bg-indigo-100 text-indigo-800 border-indigo-200",
    quote: "Tôi chia backlog theo mức rủi ro, họp ngắn mỗi sáng với QA và đề xuất phát hành theo hai giai đoạn.",
    note: "Hành động cụ thể, do chính ứng viên thực hiện.",
  },
  {
    letter: "R",
    title: "R — Kết quả",
    colorBadge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    quote: "Giai đoạn đầu ra mắt đúng ngày đã điều chỉnh, và số lỗi sau phát hành ít hơn đợt trước.",
    note: "Có kết quả, nhưng chưa nêu số liệu cụ thể.",
  },
];

export default function StarSection() {
  return (
    <section id="star" className="py-20 lg:py-28 bg-slate-50/60 border-b border-slate-200">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 mb-3 shadow-2xs">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            <span>Phân tích STAR</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Đọc câu trả lời theo cấu trúc, không theo ấn tượng.
          </h2>

          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Mỗi phần của STAR được gắn trực tiếp vào câu chữ của ứng viên, để bạn thấy điều gì đã rõ và điều gì nên hỏi thêm.
          </p>
        </div>

        {/* 4 Connected or Stacked Cards */}
        <div className="space-y-4">
          {STAR_ITEMS.map((item) => (
            <div
              key={item.letter}
              className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xs hover:border-slate-300 transition-colors"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
                {/* Left: Star Badge & Title (3 cols) */}
                <div className="lg:col-span-3 flex items-center lg:items-start gap-2.5">
                  <span
                    className={`inline-flex items-center justify-center rounded-md px-2.5 py-1 text-xs font-bold font-mono border ${item.colorBadge}`}
                  >
                    {item.title}
                  </span>
                </div>

                {/* Center: Candidate Quote (6 cols) */}
                <div className="lg:col-span-6">
                  <p className="text-sm font-medium text-slate-900 leading-relaxed font-sans">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                {/* Right: Analytical Note (3 cols) */}
                <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-100 pt-2 lg:pt-0 lg:pl-6">
                  <span className="text-[11px] font-semibold text-slate-400 font-mono block mb-1">
                    Nhận định
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.note}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Evaluation Summary Footer Note */}
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-slate-600 shadow-2xs">
          <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-bold text-slate-900">Nhận xét:</span> Câu trả lời đủ bốn phần STAR; phần Kết quả cần thêm số liệu. Đây là căn cứ cho một câu hỏi — chưa đủ để kết luận về năng lực tổng thể.
          </p>
        </div>
      </div>
    </section>
  );
}
