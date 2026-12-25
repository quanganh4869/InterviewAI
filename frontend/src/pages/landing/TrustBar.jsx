import React from "react";
import { CheckCircle2, ShieldCheck, Target, Layers, FileCheck } from "lucide-react";

export default function TrustBar() {
  const PILLARS = [
    {
      icon: Target,
      label: "Phương pháp STAR",
      detail: "Chuẩn hóa phân tích Tình huống, Nhiệm vụ, Hành động & Kết quả",
    },
    {
      icon: Layers,
      label: "Đối soát ngữ nghĩa JD",
      detail: "Bóc tách kỹ năng đạt chuẩn và điểm cần làm rõ theo ngữ cảnh vai trò",
    },
    {
      icon: FileCheck,
      label: "Biên bản phỏng vấn STT",
      detail: "Ghi nhận giọng nói thành văn bản thời gian thực có dấu thời gian",
    },
    {
      icon: ShieldCheck,
      label: "Rubric 4 trụ cột độc lập",
      detail: "Đánh giá minh bạch theo Chuyên môn, Khớp JD, Giao tiếp & Tư duy",
    },
  ];

  return (
    <section className="border-b border-slate-200 bg-slate-50/60 py-8">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Positioning text */}
          <div className="lg:max-w-xs shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              QUY CHUẨN ĐÁNH GIÁ CHUYÊN NGHIỆP
            </span>
            <p className="mt-1 text-xs font-medium text-slate-700 leading-snug">
              Quy trình phỏng vấn có cấu trúc, minh bạch và dựa trên dữ liệu thực tế:
            </p>
          </div>

          {/* 4 Pillars list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 flex-1">
            {PILLARS.map((p, idx) => {
              const Icon = p.icon;
              return (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-md border border-slate-200/80 bg-white p-3 shadow-xs transition-colors hover:border-slate-300"
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-blue-50 text-blue-600 border border-blue-100">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-slate-900 truncate">
                      {p.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-slate-500 leading-tight">
                      {p.detail}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
