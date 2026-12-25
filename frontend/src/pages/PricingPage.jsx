import { Check, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import SiteFooter from "../components/marketing/SiteFooter";
import SiteHeader from "../components/marketing/SiteHeader";

const plans = [
  {
    id: "free",
    name: "Cơ bản",
    badge: "Người mới bắt đầu",
    price: "0",
    unit: "đ",
    period: "/tháng",
    desc: "Dành cho sinh viên và ứng viên muốn làm quen với quy trình phỏng vấn chuẩn hóa.",
    features: [
      "3 lượt luyện tập phỏng vấn mỗi ngày",
      "Lưu trữ tối đa 2 CV và 2 JD",
      "Phân tích kỹ năng CV-JD cơ bản",
      "Báo cáo chấm điểm tổng quan",
      "Phỏng vấn qua trình duyệt web",
    ],
    highlight: false,
    ctaText: "Bắt đầu miễn phí",
    ctaLink: "/login",
  },
  {
    id: "pro",
    name: "Chuyên nghiệp",
    badge: "Phổ biến nhất",
    price: "199.000",
    unit: "đ",
    period: "/tháng",
    desc: "Dành cho ứng viên đang tích cực tìm việc, cần luyện tập sâu theo vị trí mục tiêu.",
    features: [
      "Không giới hạn số lượt phỏng vấn/ngày",
      "Lưu trữ tối đa 15 CV và 15 JD mục tiêu",
      "Đối sánh chi tiết CV-JD & Ma trận kỹ năng",
      "Báo cáo đánh giá 4 tiêu chí chuyên sâu",
      "Ghi âm & phân tích giọng nói theo thời gian thực",
      "Bộ câu hỏi tình huống chuyên biệt theo JD",
    ],
    highlight: true,
    ctaText: "Nâng cấp gói Pro",
    ctaLink: "/login",
  },
  {
    id: "enterprise",
    name: "Doanh nghiệp",
    badge: "Đội ngũ & HR",
    price: "Liên hệ",
    unit: "",
    period: "",
    desc: "Dành cho bộ phận tuyển dụng và doanh nghiệp cần chuẩn hóa đánh giá ứng viên.",
    features: [
      "Tài khoản HR & Quản trị viên phân quyền",
      "Ngân hàng câu hỏi tùy chỉnh theo vị trí",
      "Bảng điều khiển quản lý và so sánh ứng viên",
      "Báo cáo xuất dữ liệu định dạng chuẩn",
      "Hỗ trợ kỹ thuật ưu tiên & Onboarding riêng",
    ],
    highlight: false,
    ctaText: "Liên hệ tư vấn",
    ctaLink: "/login",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col justify-between text-slate-800">
      <SiteHeader />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto pb-12">
          <img
            src="/illustrations/upgrade-pro-3d.jpg"
            alt="Nâng cấp gói dịch vụ 3D"
            className="mx-auto mb-5 h-36 w-36 rounded-3xl border border-blue-100 object-cover shadow-sm"
          />
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Bảng giá minh bạch</p>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Kế hoạch phù hợp cho từng giai đoạn ứng tuyển
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-500 leading-relaxed">
            Luyện tập không giới hạn hoặc chuẩn hóa quy trình phỏng vấn của đội ngũ với chi phí rõ ràng, không ẩn phí.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid gap-6 lg:grid-cols-3 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-lg border bg-white p-7 transition-all ${
                plan.highlight
                  ? "border-blue-600 shadow-md ring-1 ring-blue-600"
                  : "border-slate-200 shadow-xs hover:border-slate-300"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold uppercase tracking-wider text-slate-900">
                    {plan.name}
                  </span>
                  {plan.badge && (
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        plan.highlight
                          ? "bg-blue-50 text-blue-700 border border-blue-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                    {plan.price}
                  </span>
                  {plan.unit && <span className="text-base font-bold text-slate-900">{plan.unit}</span>}
                  {plan.period && <span className="text-xs text-slate-500">{plan.period}</span>}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-500 border-b border-slate-100 pb-5">
                  {plan.desc}
                </p>

                <div className="mt-5 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Quyền lợi bao gồm:</p>
                  <ul className="space-y-2.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-xs text-slate-600">
                        <Check className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 pt-4">
                <Link
                  to={plan.ctaLink}
                  className={`flex items-center justify-center gap-2 w-full rounded-md px-4 py-2.5 text-xs font-semibold transition-all ${
                    plan.highlight
                      ? "bg-blue-600 text-white hover:bg-blue-700 shadow-xs"
                      : "border border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400"
                  }`}
                >
                  <span>{plan.ctaText}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Enterprise Notice */}
        <div className="mt-12 rounded-lg border border-slate-200 bg-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xs">
          <div className="max-w-2xl">
            <h3 className="text-base font-bold text-slate-900">Cần triển khai theo nhu cầu trường học hoặc doanh nghiệp lớn?</h3>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Chúng tôi cung cấp gói giải pháp riêng với hỗ trợ tích hợp cổng đăng nhập SSO, báo cáo phân tích theo đợt tuyển dụng và cam kết SLA dịch vụ.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
          >
            Liên hệ bộ phận giải pháp
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
