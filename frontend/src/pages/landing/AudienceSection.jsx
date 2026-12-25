import React from "react";
import { UserCheck, Building2, CheckCircle2, ArrowRight } from "lucide-react";
import { API_BASE_URL } from "../../config/api";

export default function AudienceSection({ onStart }) {
  const handleStart = onStart || (() => {
    window.location.href = `${API_BASE_URL}/v1_0/auth/login/google`;
  });

  return (
    <section className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600 block">
            ĐỐI TƯỢNG SỬ DỤNG
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Giải pháp chuyên biệt cho từng vai trò
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base leading-relaxed">
            Dù bạn đang chuẩn bị cho vòng phỏng vấn tiếp theo hay đang tìm kiếm nhân sự phù hợp, hệ thống cung cấp công cụ tương ứng với mục tiêu của bạn.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Candidate Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">Dành cho Ứng viên</h3>
                  <p className="text-xs text-slate-500">Chuẩn bị kỹ lưỡng trước khi bước vào phỏng vấn thật</p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
                Tự tin bước vào buổi phỏng vấn nhờ việc làm quen trước với câu hỏi sát thực tế vị trí ứng tuyển và nhận phản hồi khách quan để hoàn thiện câu trả lời.
              </p>

              <div className="space-y-3.5">
                {[
                  {
                    title: "Phát hiện lỗ hổng kỹ năng trước khi nộp hồ sơ",
                    desc: "Biết chính xác nhà tuyển dụng yêu cầu gì mà hồ sơ hiện tại chưa nêu bật được.",
                  },
                  {
                    title: "Rèn luyện phản xạ dưới áp lực thời gian",
                    desc: "Mô phỏng giới hạn thời gian trả lời 2-3 phút như phòng phỏng vấn thực tế.",
                  },
                  {
                    title: "Nhận phân tích câu trả lời theo rubric",
                    desc: "Chỉ ra luận điểm còn thiếu, cách cấu trúc câu trả lời theo mô hình STAR.",
                  },
                  {
                    title: "Theo dõi sự tiến bộ qua từng phiên luyện",
                    desc: "Xem lại toàn bộ bản ghi âm, transcript và điểm số qua các lần phỏng vấn thử.",
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-semibold text-slate-900 block">{item.title}</span>
                      <span className="text-[11px] text-slate-500 leading-normal block mt-0.5">{item.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-200/60">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <span>Bắt đầu luyện tập ngay</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Recruiter / HR Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 flex items-center justify-center">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">Dành cho Nhà tuyển dụng & HR</h3>
                  <p className="text-xs text-slate-500">Chuẩn hóa và đẩy nhanh quy trình sàng lọc ứng viên</p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
                Giảm thiểu thời gian sơ loại hồ sơ và phỏng vấn vòng đầu mà vẫn đảm bảo đánh giá toàn diện, công bằng và có dữ liệu minh chứng rõ ràng.
              </p>

              <div className="space-y-3.5">
                {[
                  {
                    title: "Chuẩn hóa bộ câu hỏi theo từng Job Description",
                    desc: "Đảm bảo mọi ứng viên trong cùng vị trí đều được đánh giá trên cùng một chuẩn mực.",
                  },
                  {
                    title: "Sàng lọc năng lực sơ bộ hoàn toàn tự động",
                    desc: "Ứng viên thực hiện phỏng vấn sơ bộ online trước khi đến vòng phỏng vấn chuyên sâu.",
                  },
                  {
                    title: "Duyệt nhanh transcript và kết quả đánh giá",
                    desc: "Xem báo cáo tóm tắt 4 trụ cột đánh giá và dẫn chứng cụ thể từ câu trả lời của ứng viên.",
                  },
                  {
                    title: "Tiết kiệm đáng kể thời gian phỏng vấn vòng đầu",
                    desc: "Tập trung thời gian phỏng vấn trực tiếp cho các ứng viên thực sự tiềm năng.",
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-slate-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-semibold text-slate-900 block">{item.title}</span>
                      <span className="text-[11px] text-slate-500 leading-normal block mt-0.5">{item.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-200/60">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-slate-900"
              >
                <span>Tìm hiểu giải pháp cho doanh nghiệp</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
