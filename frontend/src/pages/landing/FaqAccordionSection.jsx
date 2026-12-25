import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";

const FAQS = [
  {
    q: "Hệ thống tạo câu hỏi phỏng vấn dựa trên nguyên tắc nào?",
    a: "Hệ thống đối chiếu mô tả công việc (JD) với hồ sơ ứng viên tải lên, xác định các kỹ năng cốt lõi và khoảng trống kinh nghiệm để tạo bộ câu hỏi tình huống sát thực tế của vị trí ứng tuyển.",
  },
  {
    q: "Tôi có thể phỏng vấn bằng cả tiếng Anh và tiếng Việt không?",
    a: "Có. Hệ thống hỗ trợ xử lý cho cả câu hỏi và nhận diện giọng nói bằng tiếng Việt và tiếng Anh, phù hợp với yêu cầu của từng vị trí công việc.",
  },
  {
    q: "Sau buổi phỏng vấn, tôi nhận được những thông tin gì trong báo cáo?",
    a: "Báo cáo bao gồm: Bảng điểm 4 tiêu chuẩn rubric, phân tích cấu trúc từng câu trả lời theo mô hình STAR, trích dẫn dẫn chứng thực tế và khuyến nghị cho vòng phỏng vấn tiếp theo.",
  },
  {
    q: "Dữ liệu CV và bản ghi âm của tôi có được bảo mật không?",
    a: "Toàn bộ tài liệu CV và bản ghi âm được lưu trữ bảo mật và chỉ được truy cập bởi tài khoản của bạn. Hệ thống không chia sẻ dữ liệu hồ sơ cho bất kỳ bên thứ ba nào.",
  },
];

export default function FaqAccordionSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (idx) => {
    setOpenIndex(openIndex === idx ? -1 : idx);
  };

  return (
    <section id="faq" className="py-20 lg:py-28 bg-slate-50/60 border-b border-slate-200">
      <div className="mx-auto max-w-[860px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600 block mb-2 font-mono">
            HỎI ĐÁP
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Câu hỏi thường gặp
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Những thông tin cần biết về quy trình phỏng vấn, vai trò của AI và cách vận hành của hệ thống.
          </p>
        </div>

        {/* Accordion List */}
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className="py-4">
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full flex items-center justify-between text-left text-sm sm:text-base font-semibold text-slate-900 py-2 focus:outline-hidden hover:text-blue-600 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-blue-600" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="pt-2 pb-3 text-xs sm:text-sm text-slate-600 leading-relaxed pr-8">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Additional help note */}
        <div className="mt-8 text-center text-xs text-slate-500">
          <span>Còn thắc mắc khác? </span>
          <Link to="/faq" className="text-blue-600 font-semibold hover:underline">
            Xem toàn bộ trung tâm trợ giúp FAQ →
          </Link>
        </div>
      </div>
    </section>
  );
}
