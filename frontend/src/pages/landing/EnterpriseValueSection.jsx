import React from "react";
import {
  HelpCircle,
  FileCheck2,
  BarChart3,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  ArrowRight
} from "lucide-react";

export default function EnterpriseValueSection() {
  return (
    <section id="enterprise-value" className="py-20 lg:py-28 bg-slate-50/70 border-b border-slate-200">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-16 lg:mb-20">
          <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600 block">
            GIÁ TRỊ CỐT LÕI
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Được xây dựng cho tính khách quan và nhất quán
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base leading-relaxed">
            Thay vì dựa vào cảm tính cá nhân, hệ thống hỗ trợ chuẩn hóa quy trình phỏng vấn qua các công cụ phân tích và dữ liệu minh chứng rõ ràng.
          </p>
        </div>

        <div className="space-y-16 lg:space-y-24">
          {/* Pillar 1: Chuẩn hóa câu hỏi theo khoảng trống CV & JD */}
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Text (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                01 • CHUẨN HÓA BỘ CÂU HỎI
              </span>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Đào sâu vào đúng khoảng trống năng lực thực tế.
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Loại bỏ hoàn toàn các câu hỏi lý thuyết chung chung. Hệ thống đối chiếu khoảng trống kỹ năng giữa CV và JD để tạo bộ câu hỏi tập trung vào các tình huống thực tế của dự án.
              </p>
              <div className="pt-2 space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Tự động phân loại câu hỏi: Kiến trúc, Tối ưu hóa, Xử lý sự cố</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Điều chỉnh độ khó tương ứng với số năm kinh nghiệm</span>
                </div>
              </div>
            </div>

            {/* Visual Slice: Question Generator Inspector (7 cols) */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs">
                  <span className="font-bold text-slate-900">Ma trận câu hỏi phỏng vấn theo vị trí</span>
                  <span className="font-mono text-slate-500 text-[11px]">Senior Frontend • 5 câu hỏi</span>
                </div>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-lg border border-blue-200/80 bg-blue-50/40 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-blue-900 text-[11px] uppercase tracking-wide">
                        Câu 1 • Kiến trúc hệ thống
                      </span>
                      <span className="font-mono text-[10px] text-blue-700 font-semibold bg-blue-100 px-2 py-0.5 rounded">
                        Mức độ: Nâng cao
                      </span>
                    </div>
                    <p className="font-semibold text-slate-800">
                      &ldquo;Cách phân chia state toàn cục và module boundaries trong ứng dụng Micro-frontends?&rdquo;
                    </p>
                    <span className="text-[11px] text-slate-500 mt-1 block">
                      Mục tiêu kiểm tra: Khả năng quản trị phụ thuộc và chống rò rỉ state giữa các remote apps.
                    </span>
                  </div>

                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-700 text-[11px] uppercase tracking-wide">
                        Câu 2 • Hiệu năng thực chiến
                      </span>
                      <span className="font-mono text-[10px] text-slate-600 font-semibold bg-slate-200 px-2 py-0.5 rounded">
                        Mức độ: Trung cấp
                      </span>
                    </div>
                    <p className="font-semibold text-slate-800">
                      &ldquo;Chiến lược cải thiện Largest Contentful Paint (LCP) khi tải ảnh động và web fonts?&rdquo;
                    </p>
                    <span className="text-[11px] text-slate-500 mt-1 block">
                      Mục tiêu kiểm tra: Kỹ năng tối ưu hóa Core Web Vitals theo chuẩn Google.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pillar 2: Dữ liệu minh chứng từ Transcript thời gian thực (Alternating layout: Visual left, Text right) */}
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Visual Slice: Verbatim Transcript & Evidence Explorer (7 cols) */}
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="font-bold text-slate-900">Trích xuất minh chứng & Mô hình STAR</span>
                  </div>
                  <span className="font-mono text-slate-500 text-[11px]">Khớp thời gian [02:18 - 03:45]</span>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs leading-relaxed space-y-2">
                  <p className="text-slate-700 font-sans">
                    <span className="font-bold text-slate-900">[Ứng viên]: </span>
                    &ldquo;Để giải quyết vấn đề giật lag giao diện, tôi đã dùng
                    <span className="mx-1 bg-blue-100 font-semibold text-blue-900 px-1 py-0.5 rounded">
                      [Hành động] React DevTools Profiler
                    </span>
                    để phát hiện 12 component re-render thừa. Sau khi memoize selector và chia nhỏ context, chúng tôi đã
                    <span className="mx-1 bg-emerald-100 font-semibold text-emerald-900 px-1 py-0.5 rounded">
                      [Kết quả] giảm 65% thời gian render
                    </span>
                    trên thiết bị di động.&rdquo;
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="p-2 rounded bg-emerald-50/60 border border-emerald-200/80">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase block">Điểm mạnh ghi nhận</span>
                    <span className="text-[11px] text-emerald-900 font-medium">Có số liệu định lượng (giảm 65% render)</span>
                  </div>
                  <div className="p-2 rounded bg-blue-50/60 border border-blue-200/80">
                    <span className="text-[10px] font-bold text-blue-800 uppercase block">Cấu trúc trả lời</span>
                    <span className="text-[11px] text-blue-900 font-medium">Bám sát mô hình STAR hoàn chỉnh</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Text (5 cols) */}
            <div className="lg:col-span-5 space-y-4 order-1 lg:order-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                02 • MINH CHỨNG KHÁCH QUAN
              </span>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Ghi nhận và bóc tách từng luận điểm trả lời.
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Mọi câu trả lời đều được lưu trữ âm thanh, chuyển ngữ chuẩn xác và bóc tách cấu trúc lập luận theo mô hình STAR có mốc thời gian rõ ràng để đối chiếu.
              </p>
              <div className="pt-2 space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Dễ dàng tua lại đoạn âm thanh tương ứng với câu trả lời</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Định vị chính xác các dẫn chứng số liệu trong câu nói</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pillar 3: Đánh giá độc lập 4 tiêu chí theo Rubric */}
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Text (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                03 • BẢNG ĐIỂM CHUẨN HÓA
              </span>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Đánh giá độc lập theo 4 trụ cột Rubric.
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Đánh giá ứng viên dựa trên thang đo đồng nhất cho mọi vòng tuyển dụng, tách biệt rõ ràng giữa năng lực chuyên môn, độ khớp yêu cầu và kỹ năng truyền đạt.
              </p>
              <div className="pt-2 space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Giảm thiểu tối đa thiên vị cảm tính của người phỏng vấn</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Dễ dàng so sánh năng lực giữa nhiều ứng viên cùng vị trí</span>
                </div>
              </div>
            </div>

            {/* Visual Slice: Rubric Score Breakdown (7 cols) */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3.5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs">
                  <span className="font-bold text-slate-900">Khung Rubric đánh giá tiêu chuẩn</span>
                  <span className="font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Tổng điểm: 84 / 100
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between font-semibold text-slate-800 mb-1">
                      <span>1. Chuyên môn kỹ thuật & Kiến trúc</span>
                      <span className="font-mono">86 / 100</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: "86%" }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-semibold text-slate-800 mb-1">
                      <span>2. Mức độ phù hợp với yêu cầu JD</span>
                      <span className="font-mono">88 / 100</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: "88%" }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-semibold text-slate-800 mb-1">
                      <span>3. Khả năng giải quyết vấn đề & Tư duy</span>
                      <span className="font-mono">82 / 100</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: "82%" }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-semibold text-slate-800 mb-1">
                      <span>4. Kỹ năng diễn đạt & Cấu trúc luận điểm</span>
                      <span className="font-mono">80 / 100</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: "80%" }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
