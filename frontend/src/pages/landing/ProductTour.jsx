import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Mic,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Sparkles,
  Layers,
  ChevronRight,
  Sliders,
  Volume2
} from "lucide-react";
import { API_BASE_URL } from "../../config/api";

const STAGES = [
  {
    id: "setup",
    number: "01",
    tabLabel: "Chuẩn bị & Đối soát",
    tag: "BƯỚC 1 • PHÂN TÍCH ĐẦU VÀO",
    title: "Bóc tách CV và đối soát ngữ nghĩa theo JD",
    description:
      "Tự động trích xuất lịch sử làm việc, kỹ năng cốt lõi từ CV và so sánh trực tiếp với mô tả công việc (JD) để tìm ra các điểm mạnh và khoảng trống kinh nghiệm.",
    points: [
      "Hỗ trợ nạp CV định dạng PDF và DOCX",
      "Phân tích độ tương thích kỹ năng và số năm kinh nghiệm",
      "Tự động gợi ý các chủ đề phỏng vấn trọng tâm",
    ],
    actionLabel: "Bắt đầu tải lên hồ sơ",
  },
  {
    id: "interview",
    number: "02",
    tabLabel: "Phòng phỏng vấn",
    tag: "BƯỚC 2 • PHỎNG VẤN TRỰC TIẾP",
    title: "Phỏng vấn tương tác âm thanh thời gian thực",
    description:
      "Môi trường phỏng vấn tập trung, mô phỏng chân thực quy trình trao đổi với bộ câu hỏi tình huống bám sát vị trí và áp lực thời gian thực tế.",
    points: [
      "Sinh câu hỏi độc bản bám sát hồ sơ và vị trí",
      "Nhận diện giọng nói và chuyển thành văn bản tức thời",
      "Bộ đếm thời gian kiểm soát độ dài câu trả lời",
    ],
    actionLabel: "Trải nghiệm phòng phỏng vấn",
  },
  {
    id: "report",
    number: "03",
    tabLabel: "Báo cáo Rubric",
    tag: "BƯỚC 3 • ĐÁNH GIÁ CHUẨN HÓA",
    title: "Báo cáo năng lực đa chiều và minh chứng STAR",
    description:
      "Bảng điểm phân tích theo 4 thang đo độc lập: Chuyên môn kỹ thuật, Độ bám sát JD, Kỹ năng diễn đạt và Điểm tổng quát kèm nhận xét hành động.",
    points: [
      "Chấm điểm theo rubric 4 trụ cột minh bạch",
      "Trích xuất dẫn chứng cụ thể từ câu trả lời của ứng viên",
      "Lộ trình cải thiện phản xạ và kiến thức trọng tâm",
    ],
    actionLabel: "Xem mẫu báo cáo đánh giá",
  },
];

export default function ProductTour({ onStart }) {
  const [activeTab, setActiveTab] = useState("setup");

  const currentStage = STAGES.find((s) => s.id === activeTab) || STAGES[0];

  const handleAction = () => {
    if (onStart) {
      onStart();
    } else {
      window.location.href = `${API_BASE_URL}/v1_0/auth/login/google`;
    }
  };

  return (
    <section id="product-tour" className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600 block">
            TRẢI NGHIỆM SẢN PHẨM TRỰC QUAN
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Toàn bộ quy trình diễn ra như thế nào?
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base leading-relaxed">
            Khám phá chu trình khép kín từ trích xuất hồ sơ, tương tác phỏng vấn trực tiếp đến nhận báo cáo kết quả chuẩn hóa theo khung năng lực.
          </p>
        </div>

        {/* Interactive Tab Switcher */}
        <div className="mt-10 border-b border-slate-200">
          <div className="flex space-x-2 sm:space-x-8 overflow-x-auto pb-px">
            {STAGES.map((stage) => {
              const isActive = activeTab === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveTab(stage.id)}
                  className={`group relative pb-4 text-xs sm:text-sm font-semibold transition-all focus:outline-hidden whitespace-nowrap ${
                    isActive
                      ? "text-blue-600"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <span className="mr-2 font-mono text-xs opacity-75">{stage.number}.</span>
                  <span>{stage.tabLabel}</span>
                  {isActive ? (
                    <motion.div
                      layoutId="activeTourTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    />
                  ) : (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-transparent group-hover:bg-slate-200" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content Display (Asymmetric: 38% editorial description / 62% rich product UI) */}
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Description & Checkpoints */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="inline-block rounded border border-blue-200/80 bg-blue-50/70 px-2.5 py-0.5 text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                {currentStage.tag}
              </span>
              <h3 className="mt-3 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {currentStage.title}
              </h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                {currentStage.description}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {currentStage.points.map((pt, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 mt-0.5">
                    <CheckCircle2 className="h-3 w-3" />
                  </div>
                  <span className="leading-tight pt-0.5">{pt}</span>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleAction}
                className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
              >
                <span>{currentStage.actionLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right Column: Visual Product View (>60% width) */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {activeTab === "setup" && (
                <motion.div
                  key="view-setup"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-100"
                >
                  {/* CV/JD Matching UI Slice */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="h-7 w-7 rounded bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">
                          Bảng đối soát năng lực CV & JD
                        </h4>
                        <span className="text-[11px] text-slate-500 font-mono">
                          CV_NguyenHoangNam_Frontend.pdf
                        </span>
                      </div>
                    </div>
                    <span className="rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      88% Phù hợp ngữ nghĩa
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50/70 border border-slate-200/80">
                      <span className="text-[10px] uppercase font-bold text-slate-500">
                        Vị trí mục tiêu
                      </span>
                      <p className="mt-1 font-bold text-slate-900">Senior Frontend Engineer</p>
                      <span className="text-[11px] text-slate-500">Shopee Singapore • Web Team</span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50/70 border border-slate-200/80">
                      <span className="text-[10px] uppercase font-bold text-slate-500">
                        Kinh nghiệm trích xuất
                      </span>
                      <p className="mt-1 font-bold text-slate-900">5.5 năm kinh nghiệm</p>
                      <span className="text-[11px] text-slate-500">Học vấn: ĐH Bách Khoa</span>
                    </div>
                  </div>

                  {/* Skills Grid */}
                  <div className="mt-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between p-2.5 rounded border border-slate-100 bg-white">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="font-semibold text-slate-800">Kỹ năng cốt lõi khớp hoàn toàn:</span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-600">React, TypeScript, Redux, Tailwind</span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded border border-amber-200/70 bg-amber-50/30">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-amber-500" />
                        <span className="font-semibold text-amber-900">Điểm cần kiểm tra sâu trong phỏng vấn:</span>
                      </div>
                      <span className="font-mono text-[11px] text-amber-800">Module Federation, LCP & TBT, CI/CD</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Trọng số đánh giá: Chuyên môn 40% • Kiến trúc 30% • Giải quyết vấn đề 30%</span>
                    <span className="font-semibold text-blue-600">Sẵn sàng khởi tạo phiên →</span>
                  </div>
                </motion.div>
              )}

              {activeTab === "interview" && (
                <motion.div
                  key="view-interview"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-100"
                >
                  {/* Interview Room UI Slice */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-bold text-slate-900">
                        Phiên phỏng vấn đang diễn ra
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-blue-600" />
                      <span className="text-xs font-mono font-bold text-slate-700">02:30 / 05:00</span>
                    </div>
                  </div>

                  <div className="mt-3 p-3.5 rounded-lg bg-blue-50/50 border border-blue-200/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                      CÂU HỎI 03 / 05 • KIẾN TRÚC & HIỆU NĂNG
                    </span>
                    <p className="mt-1 text-xs sm:text-sm font-semibold text-slate-900">
                      &ldquo;Bạn đã từng xử lý vấn đề Memory Leak hoặc vòng lặp re-render vô tận trong React 18 Concurrent Mode như thế nào?&rdquo;
                    </p>
                  </div>

                  <div className="mt-4 p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center justify-between text-[11px] pb-2 border-b border-slate-200 text-slate-600">
                      <span className="font-semibold flex items-center gap-1.5">
                        <Volume2 className="h-3.5 w-3.5 text-blue-600" />
                        Bản ghi âm & Transcript trực tiếp
                      </span>
                      <span className="font-mono text-emerald-600 text-[10px]">Đang nhận diện giọng nói</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-800 leading-relaxed">
                      &ldquo;Trong trường hợp đó, tôi sử dụng React DevTools Profiler kết hợp Memory Heap snapshot trong Chrome DevTools để cô lập component bị detach DOM nodes...&rdquo;
                    </p>
                  </div>

                  <div className="mt-4 pt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Độ trễ phản hồi: 120ms • Âm thanh stereo 48kHz</span>
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Âm lượng rõ ràng
                    </span>
                  </div>
                </motion.div>
              )}

              {activeTab === "report" && (
                <motion.div
                  key="view-report"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-100"
                >
                  {/* Evaluation Report UI Slice */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">
                        Báo cáo năng lực phỏng vấn • Chuẩn Rubric
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Ứng viên: Lê Hoàng Nam • Ghi chú: Dữ liệu mô phỏng
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-extrabold text-slate-900">84</span>
                      <span className="text-xs text-slate-400 font-semibold"> / 100</span>
                    </div>
                  </div>

                  {/* 4 Pillar Breakdown */}
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { label: "Chuyên môn", score: "86/100", status: "Xuất sắc" },
                      { label: "Khớp JD", score: "88/100", status: "Rất cao" },
                      { label: "Diễn đạt", score: "80/100", status: "Mạch lạc" },
                      { label: "Tư duy", score: "82/100", status: "Chặt chẽ" },
                    ].map((item, i) => (
                      <div key={i} className="p-2.5 rounded bg-slate-50 border border-slate-200 text-center">
                        <span className="block text-[10px] text-slate-500 uppercase font-bold">{item.label}</span>
                        <span className="block font-bold text-slate-900 text-sm mt-0.5">{item.score}</span>
                        <span className="block text-[10px] text-emerald-600 font-medium">{item.status}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <span className="font-bold text-slate-800 block mb-1">
                      Nhận xét tổng quan của hệ thống:
                    </span>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      Ứng viên thể hiện kiến thức vững chắc về kiến trúc web hiện đại và tối ưu hiệu năng. Câu trả lời bám sát mô hình STAR có số liệu định lượng (giảm 42% bundle). Cần bổ sung ví dụ thực tế về quản trị micro-services phức tạp.
                    </p>
                  </div>

                  <div className="mt-4 pt-2 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono text-[11px]">Khuyến nghị: Đủ điều kiện vòng kỹ thuật chuyên sâu</span>
                    <span className="font-semibold text-blue-600">Xuất PDF báo cáo →</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
