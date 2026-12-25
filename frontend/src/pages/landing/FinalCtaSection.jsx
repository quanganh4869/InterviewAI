import React from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

export default function FinalCtaSection({ onStart }) {
  const handleStart = onStart || (() => {
    window.location.href = `${API_BASE_URL}/v1_0/auth/login/google`;
  });

  return (
    <section className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
          Buổi phỏng vấn tiếp theo, bắt đầu với căn cứ.
        </h2>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={handleStart}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 active:bg-blue-800 focus:outline-hidden"
          >
            <span>Bắt đầu phỏng vấn</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <a
            href="#demo"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-hidden"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
            <span>Xem lại demo</span>
          </a>
        </div>
      </div>
    </section>
  );
}
