import React from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

export default function FinalCTA({ onStart }) {
  const handleStart = onStart || (() => {
    window.location.href = `${API_BASE_URL}/v1_0/auth/login/google`;
  });

  return (
    <section className="relative overflow-hidden bg-slate-900 py-20 lg:py-24 text-white">
      <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-2xl mx-auto space-y-4">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            Bắt đầu buổi phỏng vấn thử ngay hôm nay.
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl mx-auto">
            Tải lên CV và mô tả công việc để nhận phản hồi phân tích chi tiết và cải thiện phản xạ phỏng vấn của bạn.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleStart}
              className="w-full sm:w-auto inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-7 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700 active:bg-blue-800"
            >
              <span>Bắt đầu phỏng vấn ngay</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="pt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-slate-400" />
            <span>Bảo mật thông tin hồ sơ • Hỗ trợ đăng nhập một chạm qua Google</span>
          </div>
        </div>
      </div>
    </section>
  );
}
