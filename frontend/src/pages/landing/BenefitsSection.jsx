import React from "react";
import { Sliders, Quote, Target } from "lucide-react";

const BENEFITS = [
  {
    icon: Sliders,
    title: "Câu hỏi nhất quán",
    desc: "Mỗi ứng viên được hỏi theo cùng một khung, dễ so sánh hơn.",
  },
  {
    icon: Quote,
    title: "Nhận định có trích dẫn",
    desc: "Mọi nhận xét đều trỏ về câu chữ cụ thể trong câu trả lời.",
  },
  {
    icon: Target,
    title: "Biết nên hỏi gì tiếp",
    desc: "Phần còn thiếu được chỉ ra để vòng sau đi thẳng vào trọng tâm.",
  },
];

export default function BenefitsSection() {
  return (
    <section className="py-20 lg:py-24 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-12 sm:mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Dành cho những buổi thảo luận sau phỏng vấn.
          </h2>
        </div>

        {/* 3 Value Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {BENEFITS.map((b, idx) => {
            const Icon = b.icon;
            return (
              <div key={idx} className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {b.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {b.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
