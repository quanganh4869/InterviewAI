import React from "react";
import { ArrowRight } from "lucide-react";

const BENEFITS = [
  {
    num: "01",
    title: "Tiết kiệm thời gian sàng lọc sơ bộ",
    desc: "Ứng viên thực hiện phỏng vấn mô phỏng bám sát JD trước khi vào vòng trực tiếp. Đội ngũ tuyển dụng chỉ cần duyệt báo cáo và nghe lại các đoạn câu trả lời trọng tâm.",
    detail: "Giảm thiểu các buổi phỏng vấn vòng 1 trùng lặp và không hiệu quả.",
  },
  {
    num: "02",
    title: "Loại bỏ hoàn toàn đánh giá cảm tính",
    desc: "Mọi điểm số đều được tính toán theo bảng rubric 4 tiêu chí thống nhất cho cùng một vị trí. Từng nhận xét đều có dẫn chứng nguyên văn để đối chiếu minh bạch.",
    detail: "Đảm bảo tính công bằng và chuẩn mực giữa tất cả các ứng viên.",
  },
  {
    num: "03",
    title: "Bàn giao dữ liệu liền mạch cho Tech Lead",
    desc: "Toàn bộ biên bản phỏng vấn, transcript đánh dấu thời gian và phân tích STAR được đóng gói thành một báo cáo duy nhất, sẵn sàng chia sẻ cho người phỏng vấn vòng sau.",
    detail: "Người phỏng vấn vòng chuyên sâu biết chính xác cần đào sâu vào lỗ hổng nào.",
  },
];

export default function CoreBenefitsSection() {
  return (
    <section id="benefits" className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600 block mb-2 font-mono">
            GIÁ TRỊ THỰC TẾ
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Được xây dựng cho hiệu quả tuyển dụng thực chiến
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Giúp ứng viên rèn luyện phản xạ phỏng vấn có căn cứ và hỗ trợ nhà tuyển dụng sàng lọc khách quan.
          </p>
        </div>

        {/* Editorial 3-Column Progression (No duplicate cards) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {BENEFITS.map((b) => (
            <div key={b.num} className="border-t border-slate-200 pt-6 space-y-3">
              <span className="font-mono text-xs font-bold text-blue-600 block">
                {b.num}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {b.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {b.desc}
              </p>
              <p className="text-[11px] font-medium text-slate-500 pt-1 border-t border-slate-100">
                {b.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
