import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, FileText, Sparkles, MessageSquare } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

export default function HeroSection({ onStart }) {
  const handleStart = onStart || (() => {
    window.location.href = `${API_BASE_URL}/v1_0/auth/login/google`;
  });

  return (
    <section className="relative overflow-hidden bg-white pt-12 pb-16 md:pt-20 md:pb-24 border-b border-slate-200">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Editorial & Clear Storytelling (7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                <span>Hỗ trợ phỏng vấn có cấu trúc</span>
              </div>

              {/* Natural 2-Line Headline */}
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-slate-900 leading-[1.14]">
                Phỏng vấn rõ ràng hơn.<br />
                Đánh giá có căn cứ hơn.
              </h1>

              {/* Concise Subtitle */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Khám phá cách AI hỗ trợ phân tích câu trả lời và hệ thống hóa đánh giá ứng viên.
              </p>

              {/* 2 Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleStart}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 active:bg-blue-800 focus:outline-hidden"
                >
                  <span>Bắt đầu phỏng vấn</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <a
                  href="#report"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-hidden"
                >
                  <FileText className="h-4 w-4 text-slate-500" />
                  <span>Báo cáo mẫu</span>
                </a>
              </div>
            </motion.div>

            {/* Editorial Principle Quote */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="pt-6 border-t border-slate-100 space-y-1 text-xs sm:text-sm"
            >
              <p className="font-semibold text-slate-900">
                Từ một câu trả lời đến một đánh giá
              </p>
              <p className="text-slate-500 leading-relaxed max-w-lg">
                Mỗi nhận định nên trỏ về điều ứng viên thực sự đã nói — không phải cảm giác sau buổi phỏng vấn.
              </p>
            </motion.div>
          </div>

          {/* Right Column: Photography + Grounded Dialogue Card (5 cols) */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="relative mx-auto max-w-md lg:max-w-none"
            >
              {/* Outer Photographic Card with Subtle Framing */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-xl shadow-slate-200/50 aspect-4/5 sm:aspect-1/1 lg:aspect-4/5 bg-slate-100">
                {/* Candidate Image */}
                <img
                  src="/candidate_interview.jpg"
                  alt="Ứng viên Minh Anh trong buổi phỏng vấn"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                  loading="eager"
                />

                {/* Gentle gradient for legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

                {/* Candidate Namepill Top */}
                <div className="absolute top-4 left-4 z-10">
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/80 backdrop-blur-md px-3 py-1 text-xs font-medium text-white border border-slate-700/60 shadow-xs">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>Minh Anh · Product Operations Lead</span>
                  </span>
                </div>

                {/* Grounded Question & Answer Overlay Card */}
                <div className="absolute bottom-4 left-4 right-4 z-10 space-y-2">
                  {/* Interview Question */}
                  <div className="rounded-xl border border-white/20 bg-slate-900/85 backdrop-blur-md p-4 text-white shadow-lg space-y-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-300">
                      <MessageSquare className="h-3 w-3" />
                      <span>CÂU HỎI TÌNH HUỐNG</span>
                    </div>

                    <p className="text-xs sm:text-sm font-medium text-slate-100 leading-snug">
                      &ldquo;Hãy kể về một lần dự án của bạn có nguy cơ trễ tiến độ. Bạn đã xử lý thế nào?&rdquo;
                    </p>

                    <div className="pt-2 border-t border-slate-700/70 text-xs text-slate-300">
                      <p className="italic font-sans text-slate-200">
                        &ldquo;Tôi chia backlog theo mức rủi ro, họp ngắn mỗi sáng với QA…&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Offset border accent */}
              <div className="absolute -bottom-3 -right-3 -z-10 w-full h-full rounded-2xl bg-slate-100 border border-slate-200 hidden sm:block" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
