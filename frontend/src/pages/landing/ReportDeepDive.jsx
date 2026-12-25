import React from "react";
import {
  FileText,
  Download,
  Share2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  ArrowRight,
  GitCompare,
  BarChart3,
  Award
} from "lucide-react";
import { API_BASE_URL } from "../../config/api";

export default function ReportDeepDive({ onStart }) {
  const handleStart = onStart || (() => {
    window.location.href = `${API_BASE_URL}/v1_0/auth/login/google`;
  });

  return (
    <section id="evaluation-report" className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600 block">
              ĐẦU RA CỦA HỆ THỐNG
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Báo cáo năng lực chuẩn hóa sau phỏng vấn
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base leading-relaxed">
              Toàn bộ dữ liệu trao đổi âm thanh được hệ thống tổng hợp thành biên bản đánh giá đa chiều, minh chứng rõ ràng và phục vụ việc ra quyết định khách quan.
            </p>
          </div>

          <div className="shrink-0 text-xs text-slate-500 font-mono">
            * Dữ liệu mô phỏng phục vụ mục đích minh họa
          </div>
        </div>

        {/* Central Enterprise Report Sheet Mockup */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-100">
          {/* Top Meta Bar */}
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                AI
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  Báo cáo đánh giá năng lực phỏng vấn • Senior Frontend Engineer
                </h3>
                <span className="text-[11px] text-slate-500">
                  Ứng viên: Lê Hoàng Nam • 5.5 năm kinh nghiệm • Mã phiên: #PRC-8041
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-xs text-slate-500 block">Điểm đánh giá tổng hợp</span>
                <span className="text-lg font-black text-slate-900">84</span>
                <span className="text-xs text-slate-400 font-semibold"> / 100</span>
              </div>
              <span className="rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                Khuyến nghị: Phù hợp
              </span>
            </div>
          </div>

          {/* Report Body */}
          <div className="p-6 lg:p-8 space-y-8">
            {/* 4 Pillars Grid */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 font-mono">
                BẢNG ĐIỂM THEO 4 TRỤ CỘT RUBRIC
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: "Chuyên môn kỹ thuật",
                    score: 86,
                    tag: "Xuất sắc",
                    note: "Nắm vững Module Federation, tối ưu bundle size và Core Web Vitals.",
                  },
                  {
                    title: "Độ khớp yêu cầu JD",
                    score: 88,
                    tag: "Rất cao",
                    note: "Đáp ứng 4/5 kỹ năng trọng tâm được mô tả trong yêu cầu công việc.",
                  },
                  {
                    title: "Tư duy giải quyết vấn đề",
                    score: 82,
                    tag: "Tốt",
                    note: "Luận điểm có căn cứ số liệu định lượng (giảm 42% bundle size).",
                  },
                  {
                    title: "Kỹ năng truyền đạt",
                    score: 80,
                    tag: "Mạch lạc",
                    note: "Cấu trúc câu trả lời rõ ràng theo mô hình STAR, nhịp độ nói vừa phải.",
                  },
                ].map((pillar, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-semibold text-slate-700">{pillar.title}</span>
                        <span className="font-mono font-bold text-slate-900">{pillar.score}/100</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 mb-3 overflow-hidden">
                        <div
                          className="bg-blue-600 h-1.5 rounded-full"
                          style={{ width: `${pillar.score}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{pillar.note}</p>
                    </div>
                    <span className="mt-3 inline-block text-[10px] font-semibold text-emerald-700">
                      • {pillar.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Questions Verdict Table */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 font-mono">
                KẾT QUẢ ĐÁNH GIÁ TỪNG CÂU HỎI TRONG PHIÊN
              </h4>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <tr>
                      <th className="py-2.5 px-4 w-16">Câu #</th>
                      <th className="py-2.5 px-4">Chủ đề & Trọng tâm</th>
                      <th className="py-2.5 px-4 w-28">Thời lượng</th>
                      <th className="py-2.5 px-4 w-24 text-right">Điểm</th>
                      <th className="py-2.5 px-4 w-36 text-center">Đánh giá</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {[
                      {
                        num: "01",
                        topic: "Kiến trúc Micro-frontends và chia sẻ state toàn cục",
                        duration: "03:42",
                        score: "85",
                        status: "Đạt yêu cầu",
                        tone: "emerald",
                      },
                      {
                        num: "02",
                        topic: "Chiến lược tối ưu chỉ số LCP và FID trên thiết bị di động",
                        duration: "04:10",
                        score: "90",
                        status: "Xuất sắc",
                        tone: "emerald",
                      },
                      {
                        num: "03",
                        topic: "Xử lý xung đột Version Dependencies trong Module Federation",
                        duration: "03:15",
                        score: "88",
                        status: "Đạt yêu cầu",
                        tone: "emerald",
                      },
                      {
                        num: "04",
                        topic: "Chiến lược kiểm thử tự động End-to-End với Playwright",
                        duration: "02:50",
                        score: "75",
                        status: "Cần làm rõ thêm",
                        tone: "amber",
                      },
                      {
                        num: "05",
                        topic: "Quy trình xử lý sự cố khẩn cấp khi Remote Container offline",
                        duration: "03:30",
                        score: "82",
                        status: "Đạt yêu cầu",
                        tone: "emerald",
                      },
                    ].map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{row.num}</td>
                        <td className="py-3 px-4 font-medium text-slate-900">{row.topic}</td>
                        <td className="py-3 px-4 font-mono text-slate-500">{row.duration}</td>
                        <td className="py-3 px-4 font-mono font-bold text-right text-slate-900">
                          {row.score}/100
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                              row.tone === "emerald"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Executive Summary & Recommendations */}
            <div className="p-4 rounded-lg bg-blue-50/40 border border-blue-200/80 text-xs">
              <span className="font-bold text-blue-900 block mb-1 text-sm">
                Kết luận đánh giá từ hệ thống:
              </span>
              <p className="text-slate-700 leading-relaxed">
                Ứng viên thể hiện nền tảng vững chắc và kinh nghiệm giải quyết các bài toán tối ưu hiệu năng frontend quy mô lớn. 
                Khuyến nghị tiếp tục phỏng vấn vòng kỹ thuật chuyên sâu với Hiring Manager. Trọng tâm cần đào sâu thêm: chiến lược test automation toàn diện cho các micro-services.
              </p>
            </div>
          </div>

          {/* Action Footer */}
          <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              Báo cáo có thể tải về dưới dạng PDF hoặc chia sẻ nội bộ qua đường dẫn bảo mật.
            </span>
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
            >
              <span>Thực hiện phỏng vấn để nhận báo cáo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
