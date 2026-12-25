import React from "react";

export default function ReportSection() {
  return (
    <section id="report" className="border-b border-slate-200 bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Authentic Report Preview (7 cols) */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-slate-200 bg-white shadow-xs">
              {/* Report Header */}
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-3 text-xs">
                <div>
                  <h4 className="font-bold text-slate-900">Báo cáo đánh giá năng lực phỏng vấn</h4>
                  <p className="text-[11px] text-slate-500">Ứng viên: Nguyễn Hoàng Nam • Senior Frontend Engineer</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black tracking-tight text-slate-900">84</span>
                  <span className="text-xs text-slate-400 font-semibold"> / 100</span>
                </div>
              </div>

              {/* Report Body */}
              <div className="p-5 space-y-4 text-xs">
                {/* 4 Rubric Criteria Grid */}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Bảng điểm Rubric 4 tiêu chí
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
                    <div className="rounded border border-slate-200 bg-slate-50/50 p-2.5">
                      <span className="text-[10px] font-semibold text-slate-500 block">Chuyên môn</span>
                      <strong className="text-sm font-extrabold text-slate-900 mt-0.5 block">86</strong>
                    </div>
                    <div className="rounded border border-slate-200 bg-slate-50/50 p-2.5">
                      <span className="text-[10px] font-semibold text-slate-500 block">Khớp JD</span>
                      <strong className="text-sm font-extrabold text-slate-900 mt-0.5 block">88</strong>
                    </div>
                    <div className="rounded border border-slate-200 bg-slate-50/50 p-2.5">
                      <span className="text-[10px] font-semibold text-slate-500 block">Giao tiếp</span>
                      <strong className="text-sm font-extrabold text-slate-900 mt-0.5 block">80</strong>
                    </div>
                    <div className="rounded border border-slate-200 bg-slate-50/50 p-2.5">
                      <span className="text-[10px] font-semibold text-slate-500 block">Giải quyết vấn đề</span>
                      <strong className="text-sm font-extrabold text-slate-900 mt-0.5 block">82</strong>
                    </div>
                  </div>
                </div>

                {/* Executive Summary */}
                <div className="rounded border border-slate-100 bg-slate-50/70 p-3">
                  <span className="text-[10px] font-bold uppercase text-slate-500">
                    Nhận xét tổng hợp (Executive Summary)
                  </span>
                  <p className="mt-1 text-slate-700 leading-relaxed text-xs">
                    Ứng viên nắm vững kiến trúc web hiện đại và quy trình tối ưu hiệu năng. Phản xạ tư duy logic tốt, nêu bật được vai trò cá nhân trong việc giải quyết sự cố production.
                  </p>
                </div>

                {/* Recommendations */}
                <div className="rounded border border-slate-100 bg-slate-50/70 p-3">
                  <span className="text-[10px] font-bold uppercase text-slate-500">
                    Khuyến nghị cải thiện
                  </span>
                  <p className="mt-1 text-slate-700 leading-relaxed text-xs">
                    Nên bổ sung thêm số liệu định lượng (metrics) cụ thể khi mô tả kết quả đạt được (ví dụ: giảm thời gian render bao nhiêu % hoặc cải thiện điểm Core Web Vitals cụ thể).
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Narrative (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
              ĐÁNH GIÁ NĂNG LỰC
            </span>

            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Đánh giá chi tiết sau mỗi phiên phỏng vấn.
            </h2>

            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Kết quả phỏng vấn không dừng lại ở một con số chung chung. Hệ thống xây dựng báo cáo phân tích đa chiều giúp bạn nhận biết chính xác điểm mạnh cần phát huy và lỗ hổng cần hoàn thiện.
            </p>

            <div className="pt-2 space-y-3 text-xs text-slate-700">
              <div className="border-l-2 border-slate-300 pl-3">
                <strong className="block text-slate-900">Tiêu chuẩn Rubric minh bạch</strong>
                <span className="text-slate-500">Phân tách thành 4 thang đo độc lập, giúp nhận diện rõ nguyên nhân điểm cao hoặc điểm chưa đạt.</span>
              </div>
              <div className="border-l-2 border-slate-300 pl-3">
                <strong className="block text-slate-900">Bằng chứng từ câu trả lời thật</strong>
                <span className="text-slate-500">Mọi nhận xét đều dựa trên bản ghi âm và transcript nội dung trả lời thực tế của ứng viên.</span>
              </div>
              <div className="border-l-2 border-slate-300 pl-3">
                <strong className="block text-slate-900">Lộ trình tinh chỉnh cụ thể</strong>
                <span className="text-slate-500">Gợi ý cách diễn đạt và cấu trúc lại câu trả lời theo tiêu chuẩn tuyển dụng chuyên nghiệp.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
