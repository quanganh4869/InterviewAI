import React from 'react';
import {
  FileText,
  GitCompare,
  HelpCircle,
  Mic,
  FileCheck2,
  BarChart3,
  History,
  Users
} from 'lucide-react';

const FEATURES = [
  {
    icon: FileText,
    title: 'Trích xuất và chuẩn hóa CV',
    desc: 'Tự động bóc tách cấu trúc học vấn, kinh nghiệm làm việc, kỹ năng chuyên môn và chứng chỉ từ các định dạng PDF và DOCX.'
  },
  {
    icon: GitCompare,
    title: 'Đối soát ngữ nghĩa CV & JD',
    desc: 'So sánh mức độ phù hợp dựa trên ngữ cảnh thực tế của bản mô tả công việc, làm rõ điểm mạnh và kỹ năng còn thiếu.'
  },
  {
    icon: HelpCircle,
    title: 'Bộ câu hỏi bám sát vị trí',
    desc: 'Tự động tạo câu hỏi chuyên môn, tình huống và văn hóa dựa trên khoảng trống kiến thức giữa hồ sơ và yêu cầu tuyển dụng.'
  },
  {
    icon: Mic,
    title: 'Phỏng vấn thoại & video trực tiếp',
    desc: 'Môi trường phỏng vấn mô phỏng phản hồi giọng nói theo thời gian thực với giới hạn thời gian thực tế cho từng câu hỏi.'
  },
  {
    icon: FileCheck2,
    title: 'Chuyển đổi giọng nói thành văn bản',
    desc: 'Ghi nhận toàn bộ nội dung câu trả lời thành văn bản có mốc thời gian, tạo dữ liệu đối chiếu chính xác sau phiên trao đổi.'
  },
  {
    icon: BarChart3,
    title: 'Báo cáo rubric đa chiều',
    desc: 'Chấm điểm và phân tích theo 4 trục: chuyên môn, độ khớp vị trí, kỹ năng giao tiếp và khả năng giải quyết vấn đề.'
  },
  {
    icon: History,
    title: 'Lịch sử & theo dõi tiến độ',
    desc: 'Lưu trữ toàn bộ phiên phỏng vấn, điểm số qua từng lần luyện tập và biểu đồ tiến bộ để ứng viên cải thiện liên tục.'
  },
  {
    icon: Users,
    title: 'Quản lý tuyển dụng tập trung',
    desc: 'Cung cấp góc nhìn tổng quan cho HR và Hiring Manager về danh sách ứng viên, điểm số sàng lọc và biên bản phỏng vấn.'
  }
];

export const FeaturesSection = () => {
  return (
    <section id="features" className="py-20 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-14">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">
            Năng lực hệ thống
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Được xây dựng cho toàn bộ quy trình đánh giá năng lực
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Từ phân tích hồ sơ đầu vào đến báo cáo đánh giá chi tiết, từng mô-đun được kết nối liền mạch để đảm bảo tính khách quan và nhất quán.
          </p>
        </div>

        {/* Feature Grid: 4 columns on large screens, 2 columns on tablet, 1 column on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white border border-slate-200 p-5 rounded-lg flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 mb-4">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
