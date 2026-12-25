import React from "react";

const STAGES = [
  {
    number: "01",
    title: "Chuẩn bị",
    subtitle: "CV & Bản mô tả công việc (JD)",
    description: "Tải lên hồ sơ ứng viên và vị trí tuyển dụng. Hệ thống bóc tách kinh nghiệm, kỹ năng và xác định các điểm cần kiểm tra.",
  },
  {
    number: "02",
    title: "Phỏng vấn",
    subtitle: "Phiên phỏng vấn tương tác trực tiếp",
    description: "Ứng viên trả lời các câu hỏi tình huống bám sát vị trí qua micro hoặc video với bộ đếm thời gian và nhận dạng giọng nói tức thời.",
  },
  {
    number: "03",
    title: "Đánh giá",
    subtitle: "Báo cáo Rubric & Nhận xét chi tiết",
    description: "Nhận kết quả phân tích đa chiều: chuyên môn kỹ thuật, độ khớp JD, kỹ năng truyền đạt và các đề xuất tối ưu phản xạ.",
  },
];

export default function ProductFlow() {
  return (
    <section id="flow" className="border-b border-slate-200 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
            QUY TRÌNH HOẠT ĐỘNG
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Từ hồ sơ đến kết quả phỏng vấn.
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base leading-relaxed">
            Quy trình ba giai đoạn khép kín giúp ứng viên và nhà tuyển dụng đánh giá năng lực một cách khách quan và có cấu trúc.
          </p>
        </div>

        {/* Horizontal Editorial Stages */}
        <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {STAGES.map((stage, idx) => (
            <div key={stage.number} className="relative flex flex-col">
              {/* Number and Top Divider */}
              <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                <span className="font-mono text-sm font-bold text-slate-900">
                  {stage.number}
                </span>
                <span className="h-px flex-1 bg-slate-200" aria-hidden="true"></span>
              </div>

              {/* Title & Content */}
              <div className="pt-4 flex-1">
                <h3 className="text-base font-bold text-slate-900">
                  {stage.title}
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-blue-600">
                  {stage.subtitle}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  {stage.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
