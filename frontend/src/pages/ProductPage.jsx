import { ArrowRight, CheckCircle2, FileSearch, Mic, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";
import SiteFooter from "../components/marketing/SiteFooter";
import SiteHeader from "../components/marketing/SiteHeader";

const modules = [
  {
    tag: "Giai đoạn 01",
    title: "Phân tích và đối chiếu CV với JD chuyên sâu",
    desc: "Phân tích cấu trúc hồ sơ ứng viên, trích xuất kỹ năng cốt lõi và so sánh trực tiếp với mô tả công việc (JD) để xác định điểm mạnh và kinh nghiệm cần bổ sung.",
    features: [
      "Trích xuất học vấn, kinh nghiệm và kỹ năng tự động",
      "Tính toán tỷ lệ phù hợp theo từng nhóm năng lực",
      "Gợi ý chủ đề cần làm rõ trong buổi phỏng vấn",
    ],
    preview: (
      <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-xs font-mono space-y-2.5">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
          <span className="font-semibold text-slate-700">CV_Senior_Frontend.pdf</span>
          <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">88% Khớp JD</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="p-2 rounded bg-white border border-slate-200">
            <span className="text-slate-400 block font-sans">Kỹ năng cốt lõi:</span>
            <span className="font-semibold text-slate-800">React, TypeScript, Redux</span>
          </div>
          <div className="p-2 rounded bg-white border border-slate-200">
            <span className="text-slate-400 block font-sans">Cần xác minh:</span>
            <span className="font-semibold text-amber-700">Micro-frontends, CI/CD</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    tag: "Giai đoạn 02",
    title: "Phòng phỏng vấn tương tác giọng nói thời gian thực",
    desc: "Môi trường giả lập trung thực với bộ câu hỏi tình huống được cá nhân hóa theo JD. Ứng viên trả lời trực tiếp qua micro với bộ đếm thời gian và ghi âm.",
    features: [
      "Bộ câu hỏi phân theo độ khó và trách nhiệm công việc",
      "Giao diện tập trung, không phân tâm khi trả lời",
      "Chuyển đổi giọng nói thành văn bản chuẩn xác",
    ],
    preview: (
      <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-xs space-y-3">
        <div className="flex items-center justify-between text-slate-500 font-medium">
          <span>Câu hỏi 02 / 05</span>
          <span className="font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 font-bold">02:14 / 03:00</span>
        </div>
        <p className="font-semibold text-slate-800 text-[12px] bg-white p-2.5 rounded border border-slate-200">
          "Bạn đã từng tối ưu Web Vitals (LCP/CLS) cho một ứng dụng có lưu lượng lớn như thế nào?"
        </p>
        <div className="flex items-center gap-2 text-slate-500 font-mono text-[11px]">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Micro đang hoạt động • Tín hiệu âm thanh rõ nét</span>
        </div>
      </div>
    ),
  },
  {
    tag: "Giai đoạn 03",
    title: "Báo cáo đánh giá năng lực theo bộ tiêu chí chuẩn",
    desc: "Kết thúc phỏng vấn, hệ thống phân tích chi tiết toàn bộ phần trả lời theo 4 tiêu chí rõ ràng, giúp ứng viên và nhà tuyển dụng hiểu chính xác năng lực thực tế.",
    features: [
      "Điểm số minh bạch: Chuyên môn, Phù hợp JD, Giao tiếp",
      "Trích dẫn câu trả lời cụ thể kèm nhận xét cải thiện",
      "Lưu trữ lịch sử để theo dõi tiến bộ qua từng lần luyện tập",
    ],
    preview: (
      <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-xs space-y-2.5">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
          <span className="font-semibold text-slate-700">Điểm tổng kết</span>
          <span className="text-sm font-extrabold text-blue-700">8.4 / 10.0</span>
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="flex justify-between text-slate-600">
            <span>Kiến thức chuyên môn</span>
            <span className="font-bold text-slate-800">8.5/10</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Khớp yêu cầu thực tế</span>
            <span className="font-bold text-slate-800">8.2/10</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Kỹ năng trình bày & phản xạ</span>
            <span className="font-bold text-slate-800">8.6/10</span>
          </div>
        </div>
      </div>
    ),
  },
];

export default function ProductPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col justify-between text-slate-800">
      <SiteHeader />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="grid items-center gap-8 pb-12 border-b border-slate-200 lg:grid-cols-12">
          <div className="max-w-3xl lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Kiến trúc phần mềm</p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Hệ thống hỗ trợ phỏng vấn và tuyển dụng toàn diện
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-500 leading-relaxed">
              Interview AI kết hợp phân tích nội dung hồ sơ, tương tác giọng nói thời gian thực và đánh giá theo bộ tiêu chí tuyển dụng doanh nghiệp.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors"
              >
                <span>Trải nghiệm ngay</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                to="/bang-gia"
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
              >
                <span>Xem bảng giá</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white p-2 shadow-sm">
              <img
                src="/illustrations/cv-jd-match-3d.jpg"
                alt="Phân tích CV và Phỏng vấn AI 3D"
                className="h-64 w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>

        {/* Product Modules */}
        <div className="mt-12 space-y-12">
          {modules.map((mod, index) => (
            <div
              key={mod.title}
              className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 shadow-xs grid gap-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-slate-100 text-slate-700 border border-slate-200">
                  {mod.tag}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  {mod.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {mod.desc}
                </p>
                <ul className="pt-2 space-y-2">
                  {mod.features.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                      <CheckCircle2 size={15} className="text-blue-600 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5">
                {mod.preview}
              </div>
            </div>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
