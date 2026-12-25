import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Mic,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Clock,
  Volume2,
  FileCheck2,
  Award
} from "lucide-react";

const DEMO_STEPS = [
  {
    step: 1,
    title: "1. Đặt câu hỏi",
    badge: "Bước 1",
  },
  {
    step: 2,
    title: "2. Thu âm & Chuyển ngữ",
    badge: "Bước 2",
  },
  {
    step: 3,
    title: "3. Phân tích STAR",
    badge: "Bước 3",
  },
  {
    step: 4,
    title: "4. Nhận xét & Đánh giá",
    badge: "Bước 4",
  },
];

export default function LiveAiDemo() {
  const [activeStep, setActiveStep] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const timerRef = useRef(null);

  // Auto-advance through demo steps
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setTimeout(() => {
        setActiveStep((prev) => (prev < 4 ? prev + 1 : 1));
      }, 4500);
    }
    return () => clearTimeout(timerRef.current);
  }, [activeStep, isPlaying]);

  const handleStepSelect = (step) => {
    setIsPlaying(false);
    setActiveStep(step);
  };

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleReset = () => {
    setActiveStep(1);
    setIsPlaying(true);
  };

  return (
    <section id="ai-demo" className="py-20 lg:py-28 bg-slate-50/70 border-b border-slate-200">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600 block mb-2 font-mono">
            MÔ PHỎNG TRỰC TIẾP
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Xem cách AI phân tích câu trả lời theo thời gian thực
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Trực tiếp quan sát chu trình tiếp nhận âm thanh, chuyển đổi văn bản và bóc tách cấu trúc lập luận theo mô hình STAR.
          </p>
        </div>

        {/* Demo Controller Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 max-w-3xl mx-auto mb-8 bg-white p-2 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-1 overflow-x-auto">
            {DEMO_STEPS.map((s) => {
              const isActive = activeStep === s.step;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => handleStepSelect(s.step)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  {s.title}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 px-1">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 p-1.5 rounded-md hover:bg-slate-100"
              title={isPlaying ? "Tạm dừng" : "Tiếp tục chạy"}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
              <span>{isPlaying ? "Tạm dừng" : "Tự động"}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-100"
              title="Chạy lại từ đầu"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Central Interactive Demonstration Stage */}
        <div className="max-w-4xl mx-auto rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
          {/* Stage Top Bar */}
          <div className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-400 animate-ping" />
              <span className="font-semibold">Mô phỏng xử lý phỏng vấn</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400 font-mono">
                {activeStep === 1 && "Trạng thái: AI đưa ra câu hỏi"}
                {activeStep === 2 && "Trạng thái: Thu âm & Chuyển ngữ (STT)"}
                {activeStep === 3 && "Trạng thái: Bóc tách cấu trúc STAR"}
                {activeStep === 4 && "Trạng thái: Hoàn tất chấm điểm Rubric"}
              </span>
            </div>

            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-300">
              Bước {activeStep} / 4
            </span>
          </div>

          {/* Question Box (Always Visible as Context) */}
          <div className="p-5 border-b border-slate-100 bg-slate-50/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono block mb-1">
              CÂU HỎI TÌNH HUỐNG KỸ THUẬT
            </span>
            <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
              &ldquo;Bạn đã từng xử lý sự cố tràn bộ nhớ (Memory Leak) hoặc tối ưu hiệu năng render trong ứng dụng React như thế nào?&rdquo;
            </p>
          </div>

          {/* Interactive Dynamic Body */}
          <div className="p-6 sm:p-8 min-h-[290px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {/* STEP 1: Question Issued */}
              {activeStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4 text-center py-4"
                >
                  <div className="mx-auto h-12 w-12 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                    <Volume2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">
                      Hệ thống đã phát câu hỏi qua giọng nói
                    </h4>
                    <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
                      Ứng viên có 2 phút để tư duy và trả lời trực tiếp qua micro. Hệ thống sẽ lắng nghe và ghi nhận tức thì.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-blue-600" />
                    <span>Bộ đếm thời gian bắt đầu khi ứng viên cất tiếng</span>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: Live Recording & Speech-to-Text Streaming */}
              {activeStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                      <Mic className="h-4 w-4 text-red-500 animate-pulse" />
                      <span>Đang thu âm giọng nói của ứng viên</span>
                    </div>

                    {/* Animated Waveform */}
                    <div className="flex items-end gap-1 h-4">
                      {[30, 80, 50, 95, 60, 85, 40, 70, 90, 45, 75, 55].map((h, i) => (
                        <span
                          key={i}
                          className="w-1 bg-blue-600 rounded-full animate-pulse"
                          style={{ height: `${h}%`, animationDelay: `${i * 80}ms` }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 font-sans text-xs sm:text-sm text-slate-800 leading-relaxed space-y-2">
                    <p className="font-medium">
                      &ldquo;Tại dự án sàn thương mại điện tử trước đây, bảng sản phẩm gồm 10,000 dòng bị giật đơ mỗi khi người dùng cuộn nhanh. Tôi được giao nhiệm vụ tối ưu thời gian render xuống dưới 50ms mà không làm thay đổi cấu trúc dữ liệu trả về từ backend. Tôi đã áp dụng kỹ thuật Virtual Scrolling kết hợp Web Workers để tính toán bộ lọc ngầm. Nhờ vậy thời gian render giảm từ 2.4 giây xuống 16ms, RAM tiết kiệm 60%...&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono text-[11px]">Độ trễ nhận diện: 110ms • Chuẩn PCM 48kHz</span>
                    <span className="text-blue-600 font-semibold">Chuyển sang bóc tách cấu trúc STAR →</span>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: Active STAR Tagging & Highlighting */}
              {activeStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <Sparkles className="h-4 w-4 text-blue-600" />
                      <span>Nhận diện và phân đoạn cấu trúc STAR</span>
                    </div>
                    <span className="rounded bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[10px] font-bold border border-emerald-200">
                      Đạt 4/4 thành phần
                    </span>
                  </div>

                  {/* Highlighted text with STAR tags */}
                  <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed">
                    <div className="p-2.5 rounded-lg bg-blue-50/70 border border-blue-200 text-slate-800">
                      <span className="font-bold text-blue-700 text-xs uppercase tracking-wide mr-2">
                        [S • Tình huống]:
                      </span>
                      &ldquo;Tại dự án sàn thương mại điện tử trước đây, bảng sản phẩm gồm 10,000 dòng bị giật đơ mỗi khi người dùng cuộn nhanh.&rdquo;
                    </div>

                    <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200 text-slate-800">
                      <span className="font-bold text-amber-800 text-xs uppercase tracking-wide mr-2">
                        [T • Nhiệm vụ]:
                      </span>
                      &ldquo;Tôi được giao nhiệm vụ tối ưu thời gian render xuống dưới 50ms mà không làm thay đổi cấu trúc dữ liệu backend.&rdquo;
                    </div>

                    <div className="p-2.5 rounded-lg bg-indigo-50/70 border border-indigo-200 text-slate-800">
                      <span className="font-bold text-indigo-700 text-xs uppercase tracking-wide mr-2">
                        [A • Hành động]:
                      </span>
                      &ldquo;Tôi đã áp dụng kỹ thuật Virtual Scrolling kết hợp Web Workers để tính toán bộ lọc ngầm ngoài main thread.&rdquo;
                    </div>

                    <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-slate-800">
                      <span className="font-bold text-emerald-700 text-xs uppercase tracking-wide mr-2">
                        [R • Kết quả]:
                      </span>
                      &ldquo;Thời gian render giảm từ 2.4 giây xuống 16ms, RAM tiết kiệm 60% và loại bỏ hoàn toàn giật lag.&rdquo;
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 4: Instant Evaluation & Rubric Feedback */}
              {activeStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-emerald-600" />
                      <span className="text-xs font-bold text-slate-900">
                        Đánh giá câu trả lời từ AI
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-500">Điểm số:</span>
                      <span className="text-base font-extrabold text-slate-900 font-mono">92</span>
                      <span className="text-xs text-slate-400">/ 100</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">
                          Luận điểm giải quyết vấn đề xuất sắc
                        </span>
                        <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                          Ứng viên nắm vững bản chất rào cản hiệu năng và áp dụng đúng công cụ (Virtual Scrolling & Web Workers). Câu trả lời có số liệu định lượng rõ ràng (2.4s xuống 16ms).
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-center text-xs">
                      <div className="p-2 rounded bg-white border border-slate-100">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Kiến trúc</span>
                        <span className="font-bold text-slate-800 font-mono mt-0.5 block">95/100</span>
                      </div>
                      <div className="p-2 rounded bg-white border border-slate-100">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Cấu trúc STAR</span>
                        <span className="font-bold text-emerald-700 font-mono mt-0.5 block">100/100</span>
                      </div>
                      <div className="p-2 rounded bg-white border border-slate-100">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">Thuyết phục</span>
                        <span className="font-bold text-slate-800 font-mono mt-0.5 block">90/100</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Stage Disclaimer Footer */}
          <div className="bg-slate-50 border-t border-slate-100 px-6 py-3 flex items-center justify-between text-[11px] text-slate-500">
            <span>* Dữ liệu mô phỏng frontend thể hiện đúng quy trình phân tích của hệ thống</span>
            <button
              type="button"
              onClick={() => setActiveStep((prev) => (prev < 4 ? prev + 1 : 1))}
              className="font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
            >
              <span>Xem bước tiếp theo</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
