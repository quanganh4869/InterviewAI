import React from "react";
import { Mic, Video, Clock } from "lucide-react";

export default function InterviewSection() {
  return (
    <section id="interview" className="border-b border-slate-200 bg-slate-50/70 py-20 lg:py-24">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Description (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
              TRẢI NGHIỆM PHỎNG VẤN
            </span>

            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Phòng phỏng vấn tương tác thực tế.
            </h2>

            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Không gian phỏng vấn tập trung, mô phỏng chân thực quy trình trao đổi trực tiếp với nhà tuyển dụng qua giọng nói và video, có kiểm soát thời lượng câu trả lời.
            </p>

            <div className="pt-2 space-y-3 text-xs text-slate-700">
              <div className="flex items-start gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0"></span>
                <span>Bộ câu hỏi phỏng vấn được điều chỉnh cá nhân hóa theo từng hồ sơ và vị trí mục tiêu.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0"></span>
                <span>Ghi âm trực tiếp và chuyển đổi giọng nói thành văn bản (Speech-to-Text) chính xác.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0"></span>
                <span>Bộ đếm thời gian linh hoạt rèn luyện khả năng tóm tắt và trình bày theo mô hình STAR.</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interview Workspace Preview (7 cols) */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-slate-200 bg-white shadow-xs overflow-hidden">
              {/* Workspace Top Bar */}
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-900 px-4 py-2.5 text-xs text-white">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="font-medium text-slate-200">Phiên phỏng vấn trực tiếp</span>
                </div>
                <div className="flex items-center gap-4 text-slate-400 font-mono text-[11px]">
                  <span>Câu 03 / 05</span>
                  <span className="flex items-center gap-1 text-slate-200">
                    <Clock size={12} />
                    02:30
                  </span>
                </div>
              </div>

              {/* Workspace Body */}
              <div className="p-5 space-y-4 text-xs">
                {/* Question Block */}
                <div className="rounded border border-slate-200 bg-slate-50/80 p-3.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Câu hỏi phỏng vấn
                  </span>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-900">
                    "Hãy mô tả một tình huống bạn phát hiện bottleneck hiệu năng nghiêm trọng trên production. Bạn đã đo lường, xác định nguyên nhân gốc rễ và khắc phục như thế nào?"
                  </p>
                </div>

                {/* Candidate Feed & Mic Status */}
                <div className="grid gap-3 sm:grid-cols-12">
                  {/* Camera / Feed slice */}
                  <div className="sm:col-span-5 rounded border border-slate-200 bg-slate-900 p-3 text-white flex flex-col justify-between aspect-video sm:aspect-auto">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Camera</span>
                      <span className="text-emerald-400">HD 720p</span>
                    </div>
                    <div className="text-center py-2">
                      <span className="inline-block text-xs font-medium text-slate-300">
                        Nguyễn Hoàng Nam
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-800 pt-1.5">
                      <span className="flex items-center gap-1 text-emerald-400">
                        <Mic size={11} /> Đang thu âm
                      </span>
                      <span>Microphone OK</span>
                    </div>
                  </div>

                  {/* Real-time Transcription Stream */}
                  <div className="sm:col-span-7 rounded border border-slate-200 bg-white p-3 space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-1 border-b border-slate-100 text-[10px] text-slate-500">
                        <span className="font-bold uppercase">Nhận dạng lời nói (Live Transcript)</span>
                        <span className="text-emerald-600 font-medium">Thời gian thực</span>
                      </div>
                      <p className="mt-2 font-mono text-[11px] leading-relaxed text-slate-700">
                        "...chúng tôi nhận thấy chỉ số Interaction to Next Paint (INP) tăng đột biến khi người dùng mở giỏ hàng. Qua profiling bằng Chrome DevTools, tôi phát hiện component render lại toàn bộ danh mục do thiếu ghi nhớ dependency..."
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Độ dài: 84 từ</span>
                      <span className="text-blue-600 font-semibold">Tín hiệu rõ ràng</span>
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
