import React from "react";
import { ArrowRight, CheckCircle2, Award, FileText } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

export default function ReportMinimalSection({ onStart }) {
  const handleStart = onStart || (() => {
    window.location.href = `${API_BASE_URL}/v1_0/auth/login/google`;
  });

  return (
    <section id="evaluation-report" className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600 block mb-2 font-mono">
            KẾT QUẢ ĐÁNH GIÁ
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Báo cáo minh bạch, dựa trên dẫn chứng câu trả lời
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Mọi điểm số đều có trích dẫn trực tiếp từ các câu trả lời của ứng viên, giúp người phỏng vấn và nhà tuyển dụng đưa ra quyết định chuẩn xác.
          </p>
        </div>

        {/* Minimalist Document Sheet Mockup */}
        <div className="max-w-4xl mx-auto rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
          {/* Document Header */}
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Báo cáo phỏng vấn năng lực • Senior Frontend Engineer
                </h3>
              </div>
              <span className="text-[11px] text-slate-500 font-mono mt-0.5 block">
                Ứng viên: Lê Hoàng Nam • Mã phiên #PRC-8041 • Dữ liệu mô phỏng
              </span>
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900 font-mono">84</span>
              <span className="text-xs text-slate-400 font-bold">/ 100</span>
              <span className="ml-2 rounded bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[11px] font-bold border border-emerald-200">
                Đạt yêu cầu
              </span>
            </div>
          </div>

          {/* Document Content */}
          <div className="p-6 sm:p-8 space-y-7">
            {/* 4 Rubric Metric Bars */}
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block mb-3">
                ĐIỂM NĂNG LỰC THEO 4 TIÊU CHÍ
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Chuyên môn kỹ thuật", score: 86, desc: "Kiến trúc React & tối ưu hiệu năng vững chắc" },
                  { label: "Mức độ khớp JD", score: 88, desc: "Đáp ứng 4/5 yêu cầu cốt lõi của vị trí" },
                  { label: "Tư duy giải quyết vấn đề", score: 82, desc: "Đưa ra giải pháp có phương pháp đo lường" },
                  { label: "Kỹ năng truyền đạt", score: 80, desc: "Cấu trúc STAR mạch lạc, nhịp độ nói vừa phải" },
                ].map((item, i) => (
                  <div key={i} className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/60">
                    <div className="flex justify-between items-center text-xs mb-1.5 font-semibold">
                      <span className="text-slate-800">{item.label}</span>
                      <span className="font-mono text-slate-900">{item.score}/100</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${item.score}%` }} />
                    </div>
                    <span className="text-[11px] text-slate-500 mt-2 block">{item.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Verbatim Citation Box */}
            <div className="p-4 rounded-xl border border-blue-200/80 bg-blue-50/40 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 font-mono block">
                DẪN CHỨNG TRÍCH XUẤT TỪ CÂU TRẢ LỜI CỦA ỨNG VIÊN
              </span>
              <p className="text-xs text-slate-800 leading-relaxed font-sans italic">
                &ldquo;...Tôi đã áp dụng kỹ thuật Virtual Scrolling kết hợp Web Workers để tính toán bộ lọc ngầm, nhờ vậy thời gian render giảm từ 2.4 giây xuống 16ms và RAM tiết kiệm 60%...&rdquo;
              </p>
              <div className="flex items-center gap-2 pt-1 text-[11px] text-blue-700 font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Minh chứng: Ứng viên có năng lực thực chiến trong tối ưu hiệu năng tải lớn.</span>
              </div>
            </div>

            {/* Hiring Verdict */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
              <div className="text-xs">
                <span className="font-bold text-slate-900 block">Đề xuất vòng tiếp theo:</span>
                <p className="text-slate-500 text-[11px]">
                  Đủ tiêu chuẩn vào vòng phỏng vấn chuyên sâu cùng Tech Lead / Hiring Manager.
                </p>
              </div>

              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 shrink-0"
              >
                <span>Tạo buổi phỏng vấn để nhận báo cáo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
