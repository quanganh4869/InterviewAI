import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Mic,
  Clock,
  Sparkles,
  CheckCircle2,
  Volume2,
  FileCheck2,
  ArrowRight
} from "lucide-react";

const STAGES = [
  {
    id: 1,
    title: "1. Đang lắng nghe",
    subtitle: "Ghi nhận âm thanh & giám sát thời lượng",
    desc: "Micro thu âm chất lượng cao, nhận diện giọng nói và theo dõi nhịp độ phản hồi trong thời gian thực.",
  },
  {
    id: 2,
    title: "2. Đang phân tích",
    subtitle: "Chuyển ngữ & nhận diện luận điểm",
    desc: "Văn bản câu trả lời xuất hiện tức thời. AI chủ động định vị các luận điểm kỹ thuật và bằng chứng số liệu.",
  },
  {
    id: 3,
    title: "3. Kết quả sẵn sàng",
    subtitle: "Đối chiếu tiêu chí & tổng hợp nhận xét",
    desc: "Hệ thống bóc tách cấu trúc lập luận và lập bảng điểm đánh giá năng lực minh bạch kèm nhận xét hành động.",
  },
];

export default function AiExperienceDemo() {
  const [currentStage, setCurrentStage] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const timerRef = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setTimeout(() => {
        setCurrentStage((prev) => (prev < 3 ? prev + 1 : 1));
      }, 5000);
    }
    return () => clearTimeout(timerRef.current);
  }, [currentStage, isPlaying]);

  const handleSelectStage = (stageId) => {
    setIsPlaying(false);
    setCurrentStage(stageId);
  };

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleReset = () => {
    setCurrentStage(1);
    setIsPlaying(true);
  };

  return (
    <section id="demo" className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600 block mb-2 font-mono">
            TRẢI NGHIỆM AI TRỰC TIẾP
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Xem cách AI lắng nghe và giải mã câu trả lời
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Chuỗi diễn biến liền mạch từ lúc ứng viên cất tiếng đến khi hệ thống tạo ra phân tích có căn cứ xác thực.
          </p>
        </div>

        {/* 2-Column Interactive Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Step Stepper & Controllers (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-3">
              {STAGES.map((s) => {
                const isActive = currentStage === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectStage(s.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all text-xs focus:outline-hidden ${
                      isActive
                        ? "border-blue-600 bg-blue-50/50 shadow-sm"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`font-bold font-mono text-xs ${
                          isActive ? "text-blue-700" : "text-slate-800"
                        }`}
                      >
                        {s.title}
                      </span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                      )}
                    </div>
                    <p className="font-semibold text-slate-800 mb-1">{s.subtitle}</p>
                    <p className="text-slate-500 text-[11px] leading-relaxed">{s.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Playback Controls */}
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-slate-200 text-slate-800 font-semibold shadow-xs hover:bg-slate-100"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3 w-3" />
                      <span>Tạm dừng</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 fill-current" />
                      <span>Tự động chạy</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="p-1.5 rounded-md hover:bg-slate-200 text-slate-600"
                  title="Chạy lại từ đầu"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <span className="text-[11px] font-mono text-slate-500">
                Giai đoạn {currentStage} / 3
              </span>
            </div>
          </div>

          {/* Right: Large Visual Interactive Stage (7 cols) */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-100">
              {/* Question Context Bar */}
              <div className="bg-slate-50/90 p-5 border-b border-slate-200">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5 font-mono">
                  <span className="font-semibold text-blue-700">CÂU HỎI TÌNH HUỐNG HIỆN TẠI</span>
                  <span className="text-slate-500">Thời lượng: 02:40</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed">
                  &ldquo;Bạn đã từng xử lý sự cố tràn bộ nhớ (Memory Leak) hoặc tối ưu hiệu năng render trong ứng dụng React như thế nào?&rdquo;
                </p>
              </div>

              {/* Dynamic State Body */}
              <div className="p-6 sm:p-7 min-h-[340px] flex flex-col justify-center bg-slate-50/40">
                <AnimatePresence mode="wait">
                  {/* State 1: Đang lắng nghe */}
                  {currentStage === 1 && (
                    <motion.div
                      key="state1"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6 text-center py-6"
                    >
                      <div className="mx-auto h-16 w-16 rounded-full bg-blue-50 border-2 border-blue-200 flex items-center justify-center text-blue-600 shadow-xs">
                        <Mic className="h-8 w-8 text-blue-600 animate-pulse" />
                      </div>

                      <div>
                        <h4 className="text-base font-bold text-slate-900">
                          Hệ thống đang ghi nhận giọng nói ứng viên
                        </h4>
                        <p className="mt-1 text-xs text-slate-500">
                          Micro thu âm 48kHz stereo • Chuẩn bị chuyển đổi thành văn bản
                        </p>
                      </div>

                      {/* Live Waveform Indicator */}
                      <div className="flex items-end justify-center gap-1.5 h-8">
                        {[25, 60, 40, 85, 55, 95, 70, 80, 50, 90, 65, 45, 75, 35].map((h, i) => (
                          <span
                            key={i}
                            className="w-1.5 rounded-full bg-blue-600 transition-all duration-200"
                            style={{ height: `${h}%` }}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* State 2: Đang phân tích (Streaming Transcript) */}
                  {currentStage === 2 && (
                    <motion.div
                      key="state2"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200 text-slate-600 font-semibold">
                        <span className="flex items-center gap-2">
                          <Volume2 className="h-4 w-4 text-blue-600" />
                          Văn bản bóc tách từ giọng nói (Speech-to-Text)
                        </span>
                        <span className="text-emerald-600 font-mono text-[11px]">Độ trễ &lt;120ms</span>
                      </div>

                      <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs text-xs sm:text-sm text-slate-800 leading-relaxed font-sans space-y-2">
                        <p>
                          &ldquo;Tại dự án sàn thương mại điện tử trước đây, bảng sản phẩm gồm 10,000 dòng bị giật đơ mỗi khi người dùng cuộn nhanh.
                          <span className="mx-1 bg-blue-100 font-semibold text-blue-900 px-1 py-0.5 rounded">
                            Tôi được giao nhiệm vụ tối ưu thời gian render xuống dưới 50ms
                          </span>
                          mà không làm thay đổi cấu trúc dữ liệu backend.
                          <span className="mx-1 bg-indigo-100 font-semibold text-indigo-900 px-1 py-0.5 rounded">
                            Tôi đã áp dụng kỹ thuật Virtual Scrolling kết hợp Web Workers
                          </span>
                          để tính toán bộ lọc ngầm. Nhờ vậy
                          <span className="mx-1 bg-emerald-100 font-semibold text-emerald-900 px-1 py-0.5 rounded">
                            thời gian render giảm từ 2.4 giây xuống 16ms, RAM tiết kiệm 60%
                          </span>
                          và loại bỏ hoàn toàn hiện tượng drop frame...&rdquo;
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="h-2 w-2 rounded-full bg-blue-600 animate-ping" />
                        <span>AI đang phân đoạn và nhận diện các yếu tố mô hình STAR...</span>
                      </div>
                    </motion.div>
                  )}

                  {/* State 3: Kết quả sẵn sàng */}
                  {currentStage === 3 && (
                    <motion.div
                      key="state3"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          <span className="font-bold text-slate-900">
                            Phân tích năng lực hoàn tất
                          </span>
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-900 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                          Điểm câu trả lời: 92 / 100
                        </span>
                      </div>

                      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 text-xs">
                        <div className="space-y-1">
                          <span className="font-bold text-slate-900 block">
                            Nhận xét từ hệ thống:
                          </span>
                          <p className="text-slate-600 leading-relaxed text-[11px]">
                            Ứng viên nắm vững rào cản hiệu năng và áp dụng đúng công cụ kỹ thuật (Virtual Scrolling & Web Workers). Cấu trúc câu trả lời có số liệu định lượng thuyết phục (2.4s xuống 16ms, tiết kiệm 60% RAM).
                          </p>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center text-xs">
                          <div className="p-2 rounded bg-slate-50 border border-slate-200">
                            <span className="text-[10px] text-slate-500 uppercase font-semibold block">Kiến trúc</span>
                            <span className="font-bold text-slate-900 font-mono mt-0.5 block">95/100</span>
                          </div>
                          <div className="p-2 rounded bg-slate-50 border border-slate-200">
                            <span className="text-[10px] text-slate-500 uppercase font-semibold block">Cấu trúc STAR</span>
                            <span className="font-bold text-emerald-700 font-mono mt-0.5 block">100/100</span>
                          </div>
                          <div className="p-2 rounded bg-slate-50 border border-slate-200">
                            <span className="text-[10px] text-slate-500 uppercase font-semibold block">Minh chứng</span>
                            <span className="font-bold text-slate-900 font-mono mt-0.5 block">90/100</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Stage Disclaimer Footer */}
              <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>* Dữ liệu mô phỏng minh họa đúng chu trình phân tích của hệ thống</span>
                <span className="text-blue-600 font-sans font-semibold">Tự động đồng bộ hóa</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
