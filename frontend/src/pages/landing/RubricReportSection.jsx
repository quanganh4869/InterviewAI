import React from "react";
import { FileText, ArrowRight } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

export default function RubricReportSection({ onStart }) {
  const handleStart = onStart || (() => {
    window.location.href = `${API_BASE_URL}/v1_0/auth/login/google`;
  });

  return (
    <section id="report" className="py-20 lg:py-28 bg-slate-50/60 border-b border-slate-200">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 mb-3 shadow-2xs">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            <span>Báo cáo theo rubric</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Một trang. Đủ để thảo luận.
          </h2>

          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Vài tiêu chí, nhận xét ngắn và trích dẫn đi kèm — để hội đồng tuyển dụng cùng nhìn vào một căn cứ.
          </p>
        </div>

        {/* Minimalist 1-Page Document Mockup */}
        <div className="max-w-3xl mx-auto rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {/* Document Top Bar */}
          <div className="border-b border-slate-200 bg-slate-50/70 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold block mb-1">
                Báo cáo đánh giá · Bản minh họa
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                Minh Anh
              </h3>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                Product Operations Lead · Vòng 2
              </p>
            </div>

            <div className="self-start sm:self-center">
              <span className="inline-flex items-center rounded-md bg-white px-3 py-1 text-xs font-medium text-slate-600 border border-slate-200 shadow-2xs">
                1 câu hỏi hành vi
              </span>
            </div>
          </div>

          {/* Document Body: 3 Criteria Sections */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Criteria 1 */}
            <div className="space-y-1.5 pb-5 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">
                  Giải quyết vấn đề
                </h4>
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Có căn cứ
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Xác định nguyên nhân và đưa ra phương án thay thế có cân nhắc rủi ro.
              </p>
            </div>

            {/* Criteria 2 */}
            <div className="space-y-1.5 pb-5 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">
                  Phối hợp và giao tiếp
                </h4>
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Có căn cứ
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Chủ động thiết lập nhịp trao đổi với nhóm liên quan.
              </p>
            </div>

            {/* Criteria 3 */}
            <div className="space-y-1.5 pb-5 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">
                  Định hướng kết quả
                </h4>
                <span className="text-[11px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Cần làm rõ
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Có kết quả rõ về tiến độ; chất lượng cần được hỏi thêm bằng số liệu.
              </p>
            </div>

            {/* Summary Box */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-1.5">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
                Tóm tắt
              </h5>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Hai tiêu chí có căn cứ rõ từ câu trả lời. Đề xuất vòng sau hỏi thêm về số liệu chất lượng sau phát hành.
              </p>
            </div>
          </div>

          {/* Document Footer Disclaimer */}
          <div className="bg-slate-50/50 border-t border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <span>
              Báo cáo hỗ trợ thảo luận, không thay thế quyết định của người phỏng vấn.
            </span>
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:text-blue-700 text-xs"
            >
              <span>Thử tạo báo cáo</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
