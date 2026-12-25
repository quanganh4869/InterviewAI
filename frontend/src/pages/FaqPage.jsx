import { Mail } from "lucide-react";
import { MainLayout } from "../components/layout";
import SiteFooter from "../components/marketing/SiteFooter";
import SiteHeader from "../components/marketing/SiteHeader";
import { useUser } from "../features/UserContext";

const faqGroups = [
  {
    category: "Quy trình phỏng vấn & AI",
    items: [
      {
        question: "Hệ thống AI tạo câu hỏi dựa trên nguyên tắc nào?",
        answer:
          "Hệ thống cá nhân hóa câu hỏi dựa trên ngành nghề, vị trí công việc, cấp độ kinh nghiệm, hồ sơ CV (nếu có) và trọng tâm luyện tập bạn chọn. AI tập trung vào các tình huống thực tế của đúng ngành nghề bạn quan tâm.",
      },
      {
        question: "Tôi có thể luyện phỏng vấn mà chưa có CV hoặc không thuộc ngành IT không?",
        answer:
          "Có. Bạn có thể chọn bất kỳ ngành nghề nào trong danh mục 34 nhóm ngành (hoặc tự nhập công việc mong muốn) tại mục Luyện phỏng vấn mà không bắt buộc phải tải CV hay chọn tin tuyển dụng có sẵn.",
      },
      {
        question: "Tôi có thể phỏng vấn bằng cả tiếng Anh và tiếng Việt không?",
        answer:
          "Có. Hệ thống hỗ trợ luyện tập bằng tiếng Việt hoặc tiếng Anh tùy theo mục tiêu công việc của bạn.",
      },
      {
        question: "Khi kết thúc phỏng vấn, tôi nhận được những thông tin gì?",
        answer:
          "Ngay sau khi buổi phỏng vấn kết thúc, hệ thống cung cấp nhận xét chi tiết theo bộ tiêu chí của ngành: điểm tham khảo, điểm mạnh có bằng chứng từ câu trả lời và các gợi ý cụ thể để trả lời tốt hơn.",
      },
    ],
  },
  {
    category: "Tài khoản, Quyền riêng tư & Dữ liệu",
    items: [
      {
        question: "Buổi luyện tập cá nhân của tôi có bị chia sẻ cho nhà tuyển dụng không?",
        answer:
          "Không. Mọi buổi luyện phỏng vấn cá nhân mặc định là riêng tư và không bao giờ được tự động chia sẻ với nhà tuyển dụng (HR). Nhà tuyển dụng chỉ xem được buổi phỏng vấn tuyển dụng chính thức mà bạn chủ động tham gia ứng tuyển.",
      },
      {
        question: "Điểm số AI có phải là quyết định tuyển dụng cuối cùng không?",
        answer:
          "Không. Điểm số và nhận xét từ AI chỉ mang tính tham khảo để hỗ trợ bạn luyện tập hoặc hỗ trợ nhà tuyển dụng tổng hợp thông tin. Quyết định tuyển dụng cuối cùng luôn thuộc về con người.",
      },
      {
        question: "Làm thế nào khi micro hoặc camera gặp trục trặc?",
        answer:
          "Bạn có thể kiểm tra lại quyền truy cập micro/camera trên trình duyệt, hoặc chuyển sang nhập trực tiếp câu trả lời bằng văn bản ngay trong thanh điều khiển của phòng phỏng vấn để không bị gián đoạn.",
      },
    ],
  },
];

function FaqContent() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <div className="border-b border-[var(--border)] pb-5">
        <p className="text-sm text-[var(--text-secondary)]">
          Giải đáp nhanh về cách luyện phỏng vấn cá nhân hóa, đối chiếu hồ sơ và bảo mật dữ liệu.
        </p>
      </div>

      <div className="space-y-8">
        {faqGroups.map((group) => (
          <section key={group.category} className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {group.category}
            </h2>
            <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] ds-list-divider">
              {group.items.map((item) => (
                <div key={item.question} className="p-5">
                  <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                    {item.question}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="flex flex-col justify-between gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Cần hỗ trợ thêm?
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Gửi email cho đội ngũ hỗ trợ nếu bạn gặp sự cố kỹ thuật hoặc cần giải đáp về tài khoản.
          </p>
        </div>
        <a
          href="mailto:support@interviewai.vn?subject=Y%C3%AAu%20c%E1%BA%A7u%20h%E1%BB%97%20tr%E1%BB%A3%20InterviewAI"
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-foreground)] transition hover:opacity-90 no-underline"
        >
          <Mail size={16} /> Liên hệ hỗ trợ
        </a>
      </section>
    </div>
  );
}

export default function FaqPage() {
  const { user } = useUser();

  // Keep authenticated users inside MainLayout (Sidebar + Header) so they never feel logged out
  if (user) {
    return (
      <MainLayout>
        <FaqContent />
      </MainLayout>
    );
  }

  return (
    <div
      data-theme="landing"
      className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] flex flex-col justify-between"
    >
      <SiteHeader />
      <main className="flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Trợ giúp &amp; Câu hỏi thường gặp
          </h1>
        </div>
        <FaqContent />
      </main>
      <SiteFooter />
    </div>
  );
}
