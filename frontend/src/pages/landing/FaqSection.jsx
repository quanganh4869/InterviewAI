import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Công cụ có tự quyết định tuyển hoặc loại ứng viên không?",
    a: "Không. Công cụ giúp sắp xếp câu trả lời và căn cứ theo tiêu chí. Quyết định cuối cùng luôn thuộc về người phỏng vấn.",
  },
  {
    q: "Dữ liệu trong bản demo này có phải do AI tạo ra trong thời gian thực không?",
    a: "Không. Toàn bộ câu trả lời, phân tích và báo cáo trên trang là dữ liệu minh họa, không được tạo bởi một yêu cầu AI thực tế.",
  },
  {
    q: "Tại sao lại dùng phương pháp STAR?",
    a: "STAR chia một câu trả lời thành Bối cảnh, Nhiệm vụ, Hành động và Kết quả, giúp người phỏng vấn thấy phần nào đã rõ và phần nào cần hỏi thêm.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (idx) => {
    setOpenIndex(openIndex === idx ? -1 : idx);
  };

  return (
    <section id="faq" className="py-20 lg:py-24 bg-slate-50/60 border-b border-slate-200">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 mb-3 shadow-2xs">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            <span>Câu hỏi</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Câu hỏi thường gặp
          </h2>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full flex items-center justify-between p-5 sm:p-6 text-left focus:outline-hidden"
                >
                  <span className="text-sm sm:text-base font-bold text-slate-900 pr-4">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-blue-600" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 border-t border-slate-100 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <p className="pt-3">{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
