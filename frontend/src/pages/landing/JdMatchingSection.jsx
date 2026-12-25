import React from "react";
import { CheckCircle2, AlertCircle, HelpCircle } from "lucide-react";

const JD_ROWS = [
  {
    requirement: "Kinh nghiệm điều phối phát hành sản phẩm",
    evidence: "“điều phối lại lịch phát hành… đề xuất phát hành theo hai giai đoạn”",
    source: "Câu trả lời phỏng vấn",
    status: "verified",
    statusLabel: "Có căn cứ",
    statusBadge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    requirement: "Làm việc chặt chẽ với QA và kỹ thuật",
    evidence: "“họp ngắn mỗi sáng với QA”",
    source: "Câu trả lời phỏng vấn",
    status: "verified",
    statusLabel: "Có căn cứ",
    statusBadge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    requirement: "Đánh giá hiệu quả bằng số liệu",
    evidence: "“số lỗi sau phát hành ít hơn đợt trước” — chưa có số liệu đi kèm",
    source: "Câu trả lời phỏng vấn",
    status: "clarify",
    statusLabel: "Cần làm rõ",
    statusBadge: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    requirement: "Quản lý ngân sách dự án",
    evidence: "Không tìm thấy thông tin trong hồ sơ hoặc câu trả lời",
    source: null,
    status: "missing",
    statusLabel: "Chưa đề cập",
    statusBadge: "bg-slate-100 text-slate-600 border-slate-200",
  },
];

export default function JdMatchingSection() {
  return (
    <section id="jd" className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            <span>Đối chiếu mô tả công việc</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Yêu cầu ở bên trái. Căn cứ ở bên phải.
          </h2>

          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Không chấm điểm phù hợp. Chỉ cho thấy yêu cầu nào đã có căn cứ, yêu cầu nào cần xác minh và điều gì chưa được nhắc tới.
          </p>
        </div>

        {/* Clean Matrix / Table Card */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          {/* Table Header */}
          <div className="hidden sm:grid grid-cols-12 gap-4 px-6 py-3.5 bg-slate-50/80 border-b border-slate-200 text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
            <div className="col-span-5">Yêu cầu vị trí</div>
            <div className="col-span-5">Căn cứ thực tế</div>
            <div className="col-span-2 text-right">Trạng thái</div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-slate-100">
            {JD_ROWS.map((row, idx) => (
              <div
                key={idx}
                className="p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-center hover:bg-slate-50/50 transition-colors"
              >
                {/* Left: Requirement (5 cols) */}
                <div className="sm:col-span-5 space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase sm:hidden block font-bold">
                    Yêu cầu
                  </span>
                  <p className="font-semibold text-sm text-slate-900">
                    {row.requirement}
                  </p>
                </div>

                {/* Center: Evidence & Source (5 cols) */}
                <div className="sm:col-span-5 space-y-1 text-xs">
                  <span className="text-[10px] font-mono text-slate-400 uppercase sm:hidden block font-bold">
                    Căn cứ
                  </span>
                  <p className="text-slate-700 italic font-sans leading-relaxed">
                    {row.evidence}
                  </p>
                  {row.source && (
                    <span className="inline-block text-[11px] text-slate-400 font-medium">
                      {row.source}
                    </span>
                  )}
                </div>

                {/* Right: Badge Status (2 cols) */}
                <div className="sm:col-span-2 sm:text-right">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${row.statusBadge}`}
                  >
                    {row.status === "verified" && <CheckCircle2 className="h-3 w-3" />}
                    {row.status === "clarify" && <AlertCircle className="h-3 w-3" />}
                    {row.status === "missing" && <HelpCircle className="h-3 w-3" />}
                    <span>{row.statusLabel}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footnote */}
        <div className="mt-4 text-right">
          <span className="text-[11px] text-slate-400 font-mono">
            Dữ liệu minh họa.
          </span>
        </div>
      </div>
    </section>
  );
}
