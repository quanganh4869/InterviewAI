import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  Sparkles
} from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "Buổi phỏng vấn bắt đầu",
    desc: "Người phỏng vấn đặt một câu hỏi hành vi đã chuẩn bị sẵn cho vị trí.",
  },
  {
    num: "02",
    title: "Câu trả lời được ghi lại",
    desc: "Nội dung trả lời hiện ra thành từng đoạn để dễ đọc lại.",
  },
  {
    num: "03",
    title: "Đánh dấu căn cứ",
    desc: "Những cụm từ cho thấy hành động và kết quả cụ thể được làm nổi bật.",
  },
  {
    num: "04",
    title: "Phân tích theo STAR",
    desc: "Mỗi đoạn được gắn với Bối cảnh, Nhiệm vụ, Hành động hoặc Kết quả.",
  },
  {
    num: "05",
    title: "Tóm tắt theo tiêu chí",
    desc: "Kết quả gom về vài tiêu chí, kèm chỗ cần hỏi thêm.",
  },
];

export default function InteractiveDemoSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setTimeout(() => {
        setActiveStep((prev) => (prev < 4 ? prev + 1 : 0));
      }, 4500);
    }
    return () => clearTimeout(timerRef.current);
  }, [activeStep, isPlaying]);

  const handleNext = () => {
    setIsPlaying(false);
    setActiveStep((prev) => (prev < 4 ? prev + 1 : 0));
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setActiveStep((prev) => (prev > 0 ? prev - 1 : 4));
  };

  const handleSelectStep = (idx) => {
    setIsPlaying(false);
    setActiveStep(idx);
  };

  return (
    <section id="demo" className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            <span>Demo tương tác</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Từ một câu trả lời đến một đánh giá
          </h2>

          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Mỗi nhận định nên trỏ về điều ứng viên thực sự đã nói — không phải cảm giác sau buổi phỏng vấn.
          </p>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: 5-Step Stepper (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            {STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => handleSelectStep(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-all text-xs focus:outline-hidden ${
                    isActive
                      ? "border-blue-600 bg-blue-50/60 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`font-mono text-xs font-bold pt-0.5 ${
                        isActive ? "text-blue-600" : "text-slate-400"
                      }`}
                    >
                      {step.num}
                    </span>
                    <div className="space-y-1">
                      <p
                        className={`font-semibold text-sm ${
                          isActive ? "text-slate-900" : "text-slate-700"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-slate-500 leading-relaxed font-normal">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Stepper Controls */}
            <div className="pt-3 flex items-center justify-between text-xs text-slate-500">
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 font-medium text-slate-700"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Tạm dừng</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Tự động chuyển bước</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-600"
                  aria-label="Bước trước"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono text-[11px] px-1">
                  {activeStep + 1} / 5
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-600"
                  aria-label="Bước sau"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Candidate Interview Card (7 cols) */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              {/* Card Header: Candidate Info */}
              <div className="bg-slate-50/80 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    Ứng viên: Minh Anh
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Product Operations Lead
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 border border-slate-200 shadow-2xs">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Bước {activeStep + 1}/5</span>
                </div>
              </div>

              {/* Question Box */}
              <div className="p-6 border-b border-slate-100 bg-slate-50/30">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block mb-1">
                  CÂU HỎI
                </span>
                <p className="text-sm font-semibold text-slate-900 leading-snug">
                  Hãy kể về một lần dự án của bạn có nguy cơ trễ tiến độ. Bạn đã xử lý thế nào?
                </p>
              </div>

              {/* Dynamic Body Content based on Step */}
              <div className="p-6 min-h-[340px]">
                <AnimatePresence mode="wait">
                  {/* Step 0: Buổi phỏng vấn bắt đầu */}
                  {activeStep === 0 && (
                    <motion.div
                      key="step-0"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6"
                    >
                      <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center space-y-3 bg-slate-50/50">
                        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                          <Clock className="h-5 w-5" />
                        </div>
                        <p className="text-sm font-medium text-slate-700">
                          Đang chờ ứng viên trả lời…
                        </p>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                          Người phỏng vấn đặt câu hỏi hành vi đã chuẩn bị sẵn cho vị trí Product Operations Lead.
                        </p>
                      </div>

                      <div className="rounded-lg bg-slate-50 p-4 border border-slate-100 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700 block mb-0.5">Phân tích</span>
                        <span>Sẽ xuất hiện sau khi có câu trả lời.</span>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 1: Câu trả lời được ghi lại */}
                  {activeStep === 1 && (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-4"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
                        CÂU TRẢ LỜI ĐƯỢC GHI LẠI
                      </span>

                      <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        <p className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                          Quý trước, đợt ra mắt tính năng thanh toán mới bị chậm hai tuần so với kế hoạch vì nhóm QA thiếu người.
                        </p>
                        <p className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                          Tôi được giao điều phối lại lịch phát hành mà không bỏ bớt các kiểm thử bảo mật.
                        </p>
                        <p className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                          Tôi chia backlog theo mức rủi ro, họp ngắn mỗi sáng với QA và đề xuất phát hành theo hai giai đoạn.
                        </p>
                        <p className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                          Giai đoạn đầu ra mắt đúng ngày đã điều chỉnh, và số lỗi sau phát hành ít hơn đợt trước.
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 2: Đánh dấu căn cứ */}
                  {activeStep === 2 && (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                        <span>ĐÁNH DẤU CĂN CỨ HÀNH ĐỘNG & KẾT QUẢ</span>
                        <span className="text-blue-600 font-semibold">4 cụm từ trọng tâm</span>
                      </div>

                      <div className="space-y-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
                        <p className="p-3 rounded-lg bg-slate-50/70 border border-slate-200">
                          Quý trước, đợt ra mắt tính năng thanh toán mới{" "}
                          <span className="bg-amber-100 text-amber-900 font-semibold px-1 rounded">
                            bị chậm hai tuần so với kế hoạch vì nhóm QA thiếu người
                          </span>
                          .
                        </p>
                        <p className="p-3 rounded-lg bg-slate-50/70 border border-slate-200">
                          Tôi được giao{" "}
                          <span className="bg-blue-100 text-blue-900 font-semibold px-1 rounded">
                            điều phối lại lịch phát hành mà không bỏ bớt các kiểm thử bảo mật
                          </span>
                          .
                        </p>
                        <p className="p-3 rounded-lg bg-slate-50/70 border border-slate-200">
                          Tôi{" "}
                          <span className="bg-indigo-100 text-indigo-900 font-semibold px-1 rounded">
                            chia backlog theo mức rủi ro, họp ngắn mỗi sáng với QA và đề xuất phát hành theo hai giai đoạn
                          </span>
                          .
                        </p>
                        <p className="p-3 rounded-lg bg-slate-50/70 border border-slate-200">
                          Giai đoạn đầu ra mắt{" "}
                          <span className="bg-emerald-100 text-emerald-900 font-semibold px-1 rounded">
                            đúng ngày đã điều chỉnh
                          </span>
                          , và{" "}
                          <span className="bg-emerald-100 text-emerald-900 font-semibold px-1 rounded">
                            số lỗi sau phát hành ít hơn đợt trước
                          </span>
                          .
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 3: Phân tích theo STAR */}
                  {activeStep === 3 && (
                    <motion.div
                      key="step-3"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-3"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
                        CẤU TRÚC STAR
                      </span>

                      <div className="space-y-2.5">
                        {/* S */}
                        <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-blue-100 text-blue-800 text-[11px] font-bold font-mono">
                              S
                            </span>
                            <span className="text-xs font-bold text-slate-800">
                              Bối cảnh
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 italic pl-7">
                            &ldquo;Quý trước, đợt ra mắt tính năng thanh toán mới bị chậm hai tuần so với kế hoạch vì nhóm QA thiếu người.&rdquo;
                          </p>
                          <p className="text-[11px] text-slate-500 pl-7">
                            Nêu rõ thời điểm, phạm vi và nguyên nhân của vấn đề.
                          </p>
                        </div>

                        {/* T */}
                        <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-amber-100 text-amber-800 text-[11px] font-bold font-mono">
                              T
                            </span>
                            <span className="text-xs font-bold text-slate-800">
                              Nhiệm vụ
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 italic pl-7">
                            &ldquo;Tôi được giao điều phối lại lịch phát hành mà không bỏ bớt các kiểm thử bảo mật.&rdquo;
                          </p>
                          <p className="text-[11px] text-slate-500 pl-7">
                            Xác định trách nhiệm cá nhân và ràng buộc cần giữ.
                          </p>
                        </div>

                        {/* A */}
                        <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-indigo-100 text-indigo-800 text-[11px] font-bold font-mono">
                              A
                            </span>
                            <span className="text-xs font-bold text-slate-800">
                              Hành động
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 italic pl-7">
                            &ldquo;Tôi chia backlog theo mức rủi ro, họp ngắn mỗi sáng với QA và đề xuất phát hành theo hai giai đoạn.&rdquo;
                          </p>
                          <p className="text-[11px] text-slate-500 pl-7">
                            Hành động cụ thể, do chính ứng viên thực hiện.
                          </p>
                        </div>

                        {/* R */}
                        <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold font-mono">
                              R
                            </span>
                            <span className="text-xs font-bold text-slate-800">
                              Kết quả
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 italic pl-7">
                            &ldquo;Giai đoạn đầu ra mắt đúng ngày đã điều chỉnh, và số lỗi sau phát hành ít hơn đợt trước.&rdquo;
                          </p>
                          <p className="text-[11px] text-slate-500 pl-7">
                            Có kết quả, nhưng chưa nêu số liệu cụ thể.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 4: Tóm tắt theo tiêu chí */}
                  {activeStep === 4 && (
                    <motion.div
                      key="step-4"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-4"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
                        TÓM TẮT CHO CÂU HỎI NÀY
                      </span>

                      <div className="space-y-3">
                        {/* Criterion 1 */}
                        <div className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="text-xs font-semibold text-slate-900">
                              Tổ chức và ưu tiên công việc
                            </p>
                            <p className="text-xs text-slate-500">
                              Chia backlog theo mức rủi ro.
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 self-start sm:self-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Có căn cứ</span>
                          </span>
                        </div>

                        {/* Criterion 2 */}
                        <div className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="text-xs font-semibold text-slate-900">
                              Phối hợp liên nhóm
                            </p>
                            <p className="text-xs text-slate-500">
                              Họp ngắn mỗi sáng với QA.
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 self-start sm:self-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Có căn cứ</span>
                          </span>
                        </div>

                        {/* Criterion 3 */}
                        <div className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="text-xs font-semibold text-slate-900">
                              Đo lường kết quả
                            </p>
                            <p className="text-xs text-slate-500">
                              &ldquo;Ít lỗi hơn&rdquo; — chưa có con số.
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 self-start sm:self-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                            <AlertCircle className="h-3 w-3" />
                            <span>Cần làm rõ</span>
                          </span>
                        </div>
                      </div>

                      {/* Follow-up Suggestion Callout */}
                      <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 flex items-start gap-2.5 text-xs">
                        <HelpCircle className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-blue-900">Gợi ý hỏi thêm: </span>
                          <span className="text-blue-800 font-sans">
                            &ldquo;Số lỗi giảm cụ thể bao nhiêu?&rdquo;
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
