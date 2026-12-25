import { ArrowRight, ChevronDown, HelpCircle, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import SiteFooter from "../components/marketing/SiteFooter";
import SiteHeader from "../components/marketing/SiteHeader";

const faqGroups = [
  {
    category: "Quy trình phỏng vấn & AI",
    items: [
      {
        question: "Hệ thống AI tạo câu hỏi dựa trên nguyên tắc nào?",
        answer:
          "Hệ thống phân tích kỹ lưỡng mô tả công việc (JD) cùng với CV bạn tải lên. AI xác định các kỹ năng cốt lõi (Core Requirements), điểm mạnh và khoảng trống kinh nghiệm (Experience Gaps) để tạo bộ câu hỏi tình huống thực tế bám sát vị trí ứng tuyển.",
      },
      {
        question: "Tôi có thể phỏng vấn bằng cả tiếng Anh và tiếng Việt không?",
        answer:
          "Có. Hệ thống hỗ trợ đa ngôn ngữ cho cả giao diện, câu hỏi và chuyển ngữ giọng nói. Bạn có thể luyện tập bằng tiếng Việt hoặc tiếng Anh tùy theo yêu cầu của vị trí công việc.",
      },
      {
        question: "Khi kết thúc phỏng vấn, tôi nhận được những thông tin gì?",
        answer:
          "Ngay sau khi buổi phỏng vấn kết thúc, hệ thống sẽ trả về báo cáo đánh giá toàn diện gồm: Điểm số trung bình theo rubric 4 tiêu chí, phân tích từng câu trả lời, điểm mạnh cần phát huy và các điểm cụ thể cần cải thiện.",
      },
    ],
  },
  {
    category: "Tài khoản & Dữ liệu",
    items: [
      {
        question: "Dữ liệu CV và nội dung phỏng vấn của tôi có được bảo mật không?",
        answer:
          "Toàn bộ tệp tin CV và bản ghi câu trả lời được lưu trữ bảo mật trên hạ tầng đám mây và chỉ được liên kết trực tiếp với tài khoản của bạn theo chính sách bảo mật nghiêm ngặt. Hệ thống không chia sẻ dữ liệu cá nhân cho bên thứ ba.",
      },
      {
        question: "Gói Miễn phí (Free) có bị giới hạn tính năng cốt lõi không?",
        answer:
          "Gói miễn phí cho phép bạn luyện tập 3 lượt mỗi ngày với đầy đủ chu trình: tải CV/JD, phỏng vấn giọng nói thời gian thực và nhận báo cáo đánh giá tiêu chuẩn.",
      },
      {
        question: "Làm thế nào để nâng cấp tài khoản hoặc liên hệ hỗ trợ?",
        answer:
          "Bạn có thể xem các mức gói dịch vụ tại trang Bảng giá hoặc gửi yêu cầu hỗ trợ trực tiếp từ tài khoản của bạn.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col justify-between text-slate-800">
      <SiteHeader />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        {/* Header */}
        <div className="text-center pb-12 border-b border-slate-200">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Trung tâm trợ giúp</p>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Câu hỏi thường gặp
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Mọi thông tin cần thiết về cơ chế phân tích CV-JD, phòng phỏng vấn giọng nói và tiêu chí chấm điểm rubric.
          </p>
        </div>

        {/* FAQ Categories */}
        <div className="mt-12 space-y-12">
          {faqGroups.map((group) => (
            <section key={group.category} className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                {group.category}
              </h2>
              <div className="grid gap-3">
                {group.items.map((item) => (
                  <div
                    key={item.question}
                    className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {item.question}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Contact banner */}
        <div className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xs">
          <div className="flex items-center gap-4">
            <img
              src="/illustrations/interview-practice-3d.jpg"
              alt="Hỗ trợ phỏng vấn AI 3D"
              className="hidden sm:block h-16 w-16 rounded-2xl border border-blue-100 object-cover"
            />
            <div>
              <h3 className="text-base font-bold text-slate-900">Bạn vẫn còn thắc mắc khác?</h3>
              <p className="mt-1 text-xs text-slate-500">
                Đội ngũ kỹ thuật và hỗ trợ người dùng luôn sẵn sàng giải đáp các câu hỏi về hệ thống.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="inline-flex shrink-0 items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors"
          >
            <span>Bắt đầu trải nghiệm</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
