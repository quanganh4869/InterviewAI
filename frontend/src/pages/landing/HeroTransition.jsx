import React from "react";

export default function HeroTransition() {
  return (
    <div className="border-b border-slate-200/80 bg-slate-50/60 py-8">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            <span className="font-semibold text-slate-700 uppercase tracking-wider text-[11px] font-mono">
              Quy trình khép kín
            </span>
            <span className="hidden md:inline text-slate-400">•</span>
            <span className="hidden md:inline text-slate-600">
              Mỗi câu trả lời đều được lưu vết âm thanh, trích xuất văn bản và đánh giá theo tiêu chí thống nhất
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono text-slate-500">
            <span>01 Lắng nghe</span>
            <span className="text-slate-300">──</span>
            <span>02 Phân tích STAR</span>
            <span className="text-slate-300">──</span>
            <span>03 Báo cáo Rubric</span>
          </div>
        </div>
      </div>
    </div>
  );
}
