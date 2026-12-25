import { ThemeToggleButton } from "../components/ui/ThemeToggleButton";
import { useReducedMotion } from "framer-motion";
import { useLandingMotion } from "./landing/useLandingMotion";
import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  Plus,
  RotateCcw,
  X,
  LogIn
} from "lucide-react";
import "./landing/landing.css";


// 3D Cartoon Illustration Assets
const HERO_IMG = "/illustrations/hero-interview-3d.jpg";
const DEMO_INTERVIEWER_IMG = "/illustrations/ai-interviewer-3d.jpg";
const TEAM_REVIEW_IMG = "/illustrations/candidate-compare-3d.jpg";

const STAR_LABELS = {
  S: "Bối cảnh",
  T: "Nhiệm vụ",
  A: "Hành động",
  R: "Kết quả",
};

const CANDIDATE = {
  name: "Minh Anh",
  role: "Product Operations Lead",
};

const QUESTION_TEXT =
  "Hãy kể về một lần dự án của bạn có nguy cơ trễ tiến độ. Bạn đã xử lý thế nào?";

const DEMO_ANSWERS = [
  {
    star: "S",
    before: "Quý trước, ",
    evidence: "đợt ra mắt tính năng thanh toán mới bị chậm hai tuần",
    after: " so với kế hoạch vì nhóm QA thiếu người.",
    note: "Nêu rõ thời điểm, phạm vi và nguyên nhân của vấn đề.",
  },
  {
    star: "T",
    before: "Tôi được giao ",
    evidence: "điều phối lại lịch phát hành mà không bỏ bớt các kiểm thử bảo mật",
    after: ".",
    note: "Xác định trách nhiệm cá nhân và ràng buộc cần giữ.",
  },
  {
    star: "A",
    before: "Tôi ",
    evidence: "chia backlog theo mức rủi ro, họp ngắn mỗi sáng với QA",
    after: " và đề xuất phát hành theo hai giai đoạn.",
    note: "Hành động cụ thể, do chính ứng viên thực hiện.",
  },
  {
    star: "R",
    before: "Giai đoạn đầu ",
    evidence: "ra mắt đúng ngày đã điều chỉnh",
    after: ", và số lỗi sau phát hành ít hơn đợt trước.",
    note: "Có kết quả, nhưng chưa nêu số liệu cụ thể.",
  },
];

const STATUS_TEXT = {
  present: "Có căn cứ",
  verify: "Cần làm rõ",
  missing: "Chưa đề cập",
};

const DEMO_CRITERIA = [
  {
    criterion: "Tổ chức và ưu tiên công việc",
    status: "present",
    reason: "Chia backlog theo mức rủi ro.",
  },
  {
    criterion: "Phối hợp liên nhóm",
    status: "present",
    reason: "Họp ngắn mỗi sáng với QA.",
  },
  {
    criterion: "Đo lường kết quả",
    status: "verify",
    reason: "“Ít lỗi hơn” — chưa có con số.",
  },
];

const JD_REQUIREMENTS = [
  {
    requirement: "Kinh nghiệm điều phối phát hành sản phẩm",
    status: "present",
    evidence: "“điều phối lại lịch phát hành… đề xuất phát hành theo hai giai đoạn”",
    source: "Câu trả lời phỏng vấn",
  },
  {
    requirement: "Làm việc chặt chẽ với QA và kỹ thuật",
    status: "present",
    evidence: "“họp ngắn mỗi sáng với QA”",
    source: "Câu trả lời phỏng vấn",
  },
  {
    requirement: "Đánh giá hiệu quả bằng số liệu",
    status: "verify",
    evidence: "“số lỗi sau phát hành ít hơn đợt trước” — chưa có số liệu đi kèm",
    source: "Câu trả lời phỏng vấn",
  },
  {
    requirement: "Quản lý ngân sách dự án",
    status: "missing",
    evidence: "Không tìm thấy thông tin trong hồ sơ hoặc câu trả lời",
    source: "—",
  },
];

const REPORT_EVALUATIONS = [
  {
    criterion: "Giải quyết vấn đề",
    status: "present",
    comment: "Xác định nguyên nhân và đưa ra phương án thay thế có cân nhắc rủi ro.",
    quote: "đề xuất phát hành theo hai giai đoạn",
  },
  {
    criterion: "Phối hợp và giao tiếp",
    status: "present",
    comment: "Chủ động thiết lập nhịp trao đổi với nhóm liên quan.",
    quote: "họp ngắn mỗi sáng với QA",
  },
  {
    criterion: "Định hướng kết quả",
    status: "verify",
    comment: "Có kết quả rõ về tiến độ; chất lượng cần được hỏi thêm bằng số liệu.",
    quote: "số lỗi sau phát hành ít hơn đợt trước",
  },
];

const FAQS = [
  {
    q: "Interview AI có đưa ra quyết định tuyển dụng không?",
    a: "Không. Công cụ giúp sắp xếp câu trả lời và căn cứ theo tiêu chí. Quyết định cuối cùng luôn thuộc về người phỏng vấn.",
  },
  {
    q: "Các ví dụ trên trang này có phải kết quả thật?",
    a: "Không. Toàn bộ câu trả lời, phân tích và báo cáo trên trang là dữ liệu minh họa, không được tạo bởi một yêu cầu AI thực tế.",
  },
  {
    q: "STAR là gì và vì sao lại dùng nó?",
    a: "STAR chia một câu trả lời thành Bối cảnh, Nhiệm vụ, Hành động và Kết quả, giúp người phỏng vấn thấy phần nào đã rõ và phần nào cần hỏi thêm.",
  },
];

const NAV_LINKS = [
  { href: "#demo", label: "Quy trình" },
  { href: "#star", label: "Phân tích STAR" },
  { href: "#jd", label: "Đối chiếu JD" },
  { href: "#report", label: "Báo cáo" },
  { href: "#faq", label: "Câu hỏi" },
];

const DEMO_STEPS = [
  {
    title: "Buổi phỏng vấn bắt đầu",
    body: "Người phỏng vấn đặt một câu hỏi hành vi đã chuẩn bị sẵn cho vị trí.",
  },
  {
    title: "Câu trả lời được ghi lại",
    body: "Nội dung trả lời hiện ra thành từng đoạn để dễ đọc lại.",
  },
  {
    title: "Đánh dấu căn cứ",
    body: "Những cụm từ cho thấy hành động và kết quả cụ thể được làm nổi bật.",
  },
  {
    title: "Phân tích theo STAR",
    body: "Mỗi đoạn được gắn với Bối cảnh, Nhiệm vụ, Hành động hoặc Kết quả.",
  },
  {
    title: "Tóm tắt theo tiêu chí",
    body: "Kết quả gom về vài tiêu chí, kèm chỗ cần hỏi thêm.",
  },
];

const POST_INTERVIEW_POINTS = [
  {
    n: "01",
    t: "Câu hỏi nhất quán",
    d: "Mỗi ứng viên được hỏi theo cùng một khung, dễ so sánh hơn.",
  },
  {
    n: "02",
    t: "Nhận định có trích dẫn",
    d: "Mọi nhận xét đều trỏ về câu chữ cụ thể trong câu trả lời.",
  },
  {
    n: "03",
    t: "Biết nên hỏi gì tiếp",
    d: "Phần còn thiếu được chỉ ra để vòng sau đi thẳng vào trọng tâm.",
  },
];

// Helper Hooks for Viewport Detection and Sequential Stepping
function useInView() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setInView(true);
        observer.disconnect();
      }
    }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, inView };
}

function useSequentialReveal(inView, totalSteps, stepInterval = 650, initialDelay = 300) {
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setStep(totalSteps);
      return;
    }
    const timeouts = [];
    for (let i = 1; i <= totalSteps; i++) {
      timeouts.push(
        window.setTimeout(() => setStep(i), initialDelay + stepInterval * (i - 1))
      );
    }
    return () => timeouts.forEach(clearTimeout);
  }, [inView, totalSteps, stepInterval, initialDelay, reduced]);

  return step;
}

// Logo Mark Component
function BrandLogo() {
  return (
    <a
      href="#top"
      className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground focus:outline-hidden"
    >
      <span
        aria-hidden="true"
        className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600 text-xs font-bold text-white"
      >
        AI
      </span>
      Interview AI
    </a>
  );
}

// Status Badges
const STATUS_BADGE_STYLE = {
  present: "bg-present-soft text-present",
  verify: "bg-verify-soft text-verify",
  missing: "bg-muted text-missing",
};

const STATUS_DOT_STYLE = {
  present: "bg-present",
  verify: "bg-verify",
  missing: "border border-missing bg-transparent",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
        STATUS_BADGE_STYLE[status] || ""
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT_STYLE[status] || ""}`}
      />
      {STATUS_TEXT[status]}
    </span>
  );
}

// Header Navigation
function HeaderNav() {
  const active = useLandingMotion(NAV_LINKS);
  const [mobileOpen, setMobileOpen] = useState(false);


  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="landing-topbar fixed inset-x-0 top-0 z-50 h-16">
      <span className="reading-progress" aria-hidden="true" />
      <div className="container-page flex h-full items-center justify-between">
        <BrandLogo />

        <nav aria-label="Chính" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={active === link.href ? "location" : undefined}
              className="landing-nav-link"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggleButton compact className="landing-theme" />
          <Link
            to="/login"
            className="landing-nav-link hidden sm:inline-flex items-center gap-1 px-2 py-1"
          >
            <LogIn size={14} />
            <span>Đăng nhập</span>
          </Link>

          <a
            href="#demo"
            className="btn btn-primary btn-sm hidden sm:inline-flex"
          >
            Xem demo
          </a>

          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full lg:hidden text-slate-700 hover:bg-blue-100/70"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Di động"
          className="lg:hidden shadow-lg"
        >
          <ul className="container-page flex flex-col py-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-base text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="pt-2 pb-2 flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="btn btn-ghost flex-1 justify-center text-sm"
              >
                Đăng nhập
              </Link>
              <a
                href="#demo"
                onClick={() => setMobileOpen(false)}
                className="btn btn-primary flex-1 justify-center text-sm"
              >
                Xem demo
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

// Hero Section
function HeroSection() {
  return (
    <section id="top" className="relative pt-28 pb-16 md:pt-32 lg:pb-24">
      <div className="container-page grid items-center gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        <div className="max-w-xl">
          <p className="eyebrow hero-in" style={{ "--i": 0 }}>
            Phỏng vấn theo vị trí
          </p>

          <h1
            className="display hero-in mt-5"
            style={{ "--i": 1 }}
          >
            Luyện phỏng vấn
            <span className="block text-primary">Tự tin ứng tuyển</span>
          </h1>

          <p
            className="hero-in mt-6 max-w-md text-lg leading-relaxed text-muted-foreground"
            style={{ "--i": 2 }}
          >
            Tải CV, chọn công việc và luyện trả lời những câu hỏi sát với vị trí bạn muốn. Xem lại từng câu trả lời để chuẩn bị cho vòng tiếp theo.
          </p>

          <div className="hero-in mt-9 flex flex-wrap gap-3" style={{ "--i": 3 }}>
            <Link to="/login" className="btn btn-primary">
              Bắt đầu luyện tập <ArrowRight size={16} />
            </Link>
            <a href="#demo" className="btn btn-ghost">
              Xem phỏng vấn mẫu
            </a>
          </div>
        </div>

        <div className="relative">
          <div className="hero-img relative aspect-[5/6] overflow-hidden rounded-[1.25rem] sm:aspect-[4/3] lg:aspect-[5/6] lg:max-h-[78vh] lg:w-full">
            <img
              src={HERO_IMG}
              alt="Ứng viên trả lời câu hỏi trong buổi phỏng vấn tại văn phòng"
              width={1280}
              height={1536}
              className="h-full w-full object-cover object-[50%_45%]"
              fetchPriority="high"
            />
          </div>

          <div className="line-in absolute -bottom-8 left-4 right-4 max-w-sm rounded-xl bg-paper p-5 shadow-[var(--shadow-float)] sm:left-auto sm:right-8 lg:-left-12 lg:right-auto lg:bottom-12">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Ví dụ · Câu hỏi 2 / 5</span>
              <span className="flex items-center gap-1.5">
                <span className="rec-dot" /> Mô phỏng
              </span>
            </div>
            <p className="mt-3 text-[15px] font-medium leading-snug">
              {QUESTION_TEXT}
            </p>
            <p className="mt-4 border-l-2 border-evidence-strong pl-3 text-sm leading-relaxed text-muted-foreground">
              “Tôi chia backlog theo mức rủi ro, họp ngắn mỗi sáng với QA…”
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// Transition / Philosophy Statement
function TransitionStatement() {
  return (
    <section className="container-page pt-24 pb-10 md:pt-32">
      <div className="grid gap-6 border-t border-border pt-10 md:grid-cols-[1fr_2fr]">
        <p className="eyebrow">Từ một câu trả lời đến một đánh giá</p>
        <p className="display text-2xl font-medium md:text-4xl">
          Mỗi nhận xét đều đi kèm trích dẫn từ câu trả lời của ứng viên.
        </p>
      </div>
    </section>
  );
}

// Card Renderer for Interactive Demo
function DemoCard({ step }) {
  const visibleAnswersCount = step === 0 ? 0 : DEMO_ANSWERS.length;

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-line bg-ink-surface text-ink-foreground">
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-ink-line p-4">
        <img
          src={DEMO_INTERVIEWER_IMG}
          alt="Người phỏng vấn đang lắng nghe và ghi chú"
          width={1280}
          height={896}
          loading="lazy"
          className="h-14 w-20 rounded-md object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">Ứng viên: {CANDIDATE.name}</p>
          <p className="text-xs text-ink-muted">{CANDIDATE.role}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          {step <= 1 ? (
            <>
              <span className="rec-dot" />
              <span
                className="wave flex h-4 items-center gap-[3px] text-ink-muted"
                aria-hidden="true"
              >
                {Array.from({ length: 6 }).map((_, i) => (
                  <span key={i} style={{ "--i": i }} />
                ))}
              </span>
            </>
          ) : (
            <span>Đã ghi xong</span>
          )}
        </div>
      </div>

      {/* Grid: Question & Answer (Left) + Analysis (Right) */}
      <div className="grid gap-0 md:grid-cols-[1.4fr_1fr]">
        {/* Left: Verbatim Dialogue */}
        <div className="p-5 md:p-6">
          <p className="text-xs text-ink-muted">Câu hỏi</p>
          <p className="mt-1.5 text-base font-medium leading-snug md:text-lg">
            {QUESTION_TEXT}
          </p>

          <div className="mt-5 space-y-3 text-[15px] leading-relaxed">
            {DEMO_ANSWERS.map((ans, idx) => (
              <p
                key={ans.star}
                className="fade-swap flex gap-3"
                data-show={idx < visibleAnswersCount}
                style={{
                  transitionDelay: step === 1 ? `${idx * 220}ms` : "0ms",
                }}
              >
                <span
                  className={`mt-0.5 w-6 shrink-0 text-xs font-semibold transition-opacity duration-500 ${
                    step >= 3
                      ? "text-evidence-strong opacity-100"
                      : "opacity-0"
                  }`}
                >
                  {ans.star}
                </span>
                <span className="text-ink-foreground/90">
                  {ans.before}
                  <span className="mark mark-ink" data-on={step >= 2}>
                    {ans.evidence}
                  </span>
                  {ans.after}
                </span>
              </p>
            ))}

            {step === 0 && (
              <p className="text-sm text-ink-muted">
                Đang chờ ứng viên trả lời…
              </p>
            )}
          </div>
        </div>

        {/* Right: Analytical Insight based on Step */}
        <div className="border-t border-ink-line p-5 md:border-t-0 md:border-l md:p-6">
          {/* Step 3: STAR */}
          <div className="fade-swap" data-show={step === 3} hidden={step !== 3}>
            <p className="text-xs text-ink-muted">Cấu trúc STAR</p>
            <ul className="mt-3 space-y-3">
              {DEMO_ANSWERS.map((item) => (
                <li key={item.star} className="text-sm">
                  <span className="font-medium">
                    {item.star} · {STAR_LABELS[item.star]}
                  </span>
                  <p className="text-ink-muted">{item.note}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Step 4: Summary by Criteria */}
          <div className="fade-swap" data-show={step === 4} hidden={step !== 4}>
            <p className="text-xs text-ink-muted">Tóm tắt cho câu hỏi này</p>
            <ul className="mt-3 space-y-3">
              {DEMO_CRITERIA.map((crit) => (
                <li key={crit.criterion} className="text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{crit.criterion}</span>
                    <span
                      className={
                        crit.status === "present"
                          ? "text-present-soft"
                          : "text-evidence-strong"
                      }
                    >
                      {STATUS_TEXT[crit.status]}
                    </span>
                  </div>
                  <p className="text-ink-muted">{crit.reason}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-ink-muted">
              Gợi ý hỏi thêm: “Số lỗi giảm cụ thể bao nhiêu?”
            </p>
          </div>

          {/* Step 0, 1, 2: Waiting/Recording info */}
          {step < 3 && (
            <div className="text-sm text-ink-muted">
              <p className="text-xs">Phân tích</p>
              <p className="mt-3">
                {step === 2
                  ? "Đã đánh dấu 4 cụm từ làm căn cứ."
                  : "Sẽ xuất hiện sau khi có câu trả lời."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Footer disclaimer */}
      <div className="border-t border-ink-line px-5 py-2.5 text-[11px] text-ink-muted">
        Bản demo minh họa · không gọi AI thật
      </div>
    </div>
  );
}

// Mobile Stepper Component
function MobileDemo() {
  const [step, setStep] = useState(0);
  const currentStepInfo = DEMO_STEPS[step] || DEMO_STEPS[0];

  return (
    <div className="mt-10 lg:hidden">
      <div aria-live="polite">
        <span className="text-sm text-ink-muted">
          0{step + 1} / 05
        </span>
        <h3 className="mt-1 text-xl font-semibold">
          {currentStepInfo.title}
        </h3>
        <p className="mt-2 text-ink-muted">{currentStepInfo.body}</p>
      </div>

      <div className="mt-6">
        <DemoCard step={step} />
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          type="button"
          className="btn btn-sm text-ink-foreground shadow-[inset_0_0_0_1px_var(--ink-line)] disabled:opacity-40"
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
        >
          <ChevronLeft size={16} /> Trước
        </button>

        {step < 4 ? (
          <button
            type="button"
            className="btn btn-sm bg-ink-foreground text-ink"
            onClick={() => setStep(step + 1)}
          >
            Tiếp <ChevronRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-sm bg-ink-foreground text-ink"
            onClick={() => setStep(0)}
          >
            <RotateCcw size={14} /> Xem lại
          </button>
        )}
      </div>
    </div>
  );
}

// Interactive 5-Step Demo Section
function InteractiveDemoSection() {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef([]);

  useEffect(() => {
    const elements = stepRefs.current.filter(Boolean);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveStep(Number(entry.target.dataset.step));
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleReplay = () => {
    stepRefs.current[0]?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "center",
    });
    setActiveStep(0);
  };

  const handleStepClick = (idx) => {
    stepRefs.current[idx]?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "center",
    });
    setActiveStep(idx);
  };

  return (
    <section id="demo" className="bg-ink py-24 text-ink-foreground md:py-32">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="text-sm text-ink-muted">Mô phỏng quy trình</p>
          <h2 className="display mt-4 text-4xl md:text-5xl">
            Một câu trả lời, năm bước rõ ràng.
          </h2>
        </div>

        {/* Desktop Sticky Scroll Stepper */}
        <div className="mt-16 hidden gap-16 lg:grid lg:grid-cols-[0.7fr_1.3fr]">
          <ol>
            {DEMO_STEPS.map((s, idx) => (
              <li key={s.title}>
                <div
                  ref={(el) => (stepRefs.current[idx] = el)}
                  data-step={idx}
                  role="button"
                  tabIndex={0}
                  aria-pressed={activeStep === idx}
                  onKeyDown={event => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleStepClick(idx);
                    }
                  }}
                  onClick={() => handleStepClick(idx)}
                  className={`flex min-h-[58vh] flex-col justify-center transition-opacity duration-500 cursor-pointer ${
                    activeStep === idx ? "step-current" : ""
                  }`}
                >
                  <span className="text-sm text-ink-muted">0{idx + 1}</span>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight">
                    {s.title}
                  </h3>
                  <p className="mt-3 max-w-xs text-ink-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="relative">
            <div className="sticky top-[calc(50vh-17rem)]">
              <DemoCard step={activeStep} />

              <div className="mt-4 flex items-center justify-between text-sm text-ink-muted">
                <div className="flex gap-1.5" aria-hidden="true">
                  {DEMO_STEPS.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1 w-8 rounded-full transition-colors ${
                        i <= activeStep ? "bg-ink-foreground" : "bg-ink-line"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="flex items-center gap-1.5 rounded-full px-3 py-1.5 hover:text-ink-foreground focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
                >
                  <RotateCcw size={14} /> Xem lại
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile View */}
        <MobileDemo />
      </div>
    </section>
  );
}

// STAR Analysis Section
function StarSection() {
  const { ref, inView } = useInView();
  const revealStep = useSequentialReveal(inView, DEMO_ANSWERS.length + 1, 260, 120);

  return (
    <section id="star" className="py-24 md:py-36">
      <div className="container-page">
        <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
          <h2 className="display text-4xl md:text-[3.25rem]">
            Phân tích câu trả lời theo mô hình STAR
          </h2>
          <p className="max-w-md text-muted-foreground md:justify-self-end">
            Mỗi phần của STAR được gắn trực tiếp vào câu chữ của ứng viên, để bạn thấy điều gì đã rõ và điều gì nên hỏi thêm.
          </p>
        </div>

        <div
          ref={ref}
          className="mt-16 rounded-2xl bg-paper p-6 shadow-[var(--shadow-float)] md:p-14"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-5 text-sm text-muted-foreground">
            <span>Bản ghi câu trả lời · Câu hỏi 2</span>
            <span>Ví dụ minh họa</span>
          </div>

          <div className="mt-8 space-y-8">
            {DEMO_ANSWERS.map((ans, idx) => {
              const isRevealed = revealStep > idx;
              return (
                <div
                  key={ans.star}
                  className="grid gap-3 md:grid-cols-[1fr_17rem] md:gap-12"
                >
                  <p className="text-xl leading-relaxed md:text-2xl md:leading-relaxed">
                    {ans.before}
                    <span className="mark" data-on={isRevealed}>
                      {ans.evidence}
                    </span>
                    {ans.after}
                  </p>
                  <div
                    className={`border-l-2 pl-4 transition-all duration-700 ${
                      isRevealed
                        ? "border-evidence-strong opacity-100 translate-x-0"
                        : "border-transparent opacity-0 translate-x-2"
                    }`}
                  >
                    <p className="text-sm font-semibold">
                      {ans.star} — {STAR_LABELS[ans.star]}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {ans.note}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className={`mt-12 border-t border-border pt-6 transition-opacity duration-700 ${
              revealStep > DEMO_ANSWERS.length ? "opacity-100" : "opacity-0"
            }`}
          >
            <p className="max-w-2xl text-base leading-relaxed">
              <span className="font-semibold">Nhận xét: </span>
              Câu trả lời đủ bốn phần STAR; phần Kết quả cần thêm số liệu. Đây là căn cứ cho một câu hỏi — chưa đủ để kết luận về năng lực tổng thể.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// JD Matching Section
const CONNECTOR_COLOR = {
  present: "bg-present",
  verify: "bg-verify",
  missing: "bg-border",
};

function JdMatchingSection() {
  const { ref, inView } = useInView();
  const revealStep = useSequentialReveal(inView, JD_REQUIREMENTS.length, 220, 120);

  return (
    <section id="jd" className="border-y border-border bg-secondary py-24 md:py-32">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="eyebrow">Đối chiếu mô tả công việc</p>
          <h2 className="display mt-4 text-4xl md:text-5xl">
            Yêu cầu ở bên trái. Căn cứ ở bên phải.
          </h2>
          <p className="mt-5 text-muted-foreground">
            Không chấm điểm phù hợp. Chỉ cho thấy yêu cầu nào đã có căn cứ, yêu cầu nào cần xác minh và điều gì chưa được nhắc tới.
          </p>
        </div>

        <div ref={ref} className="mt-14">
          <div className="hidden grid-cols-[1fr_6rem_1.3fr] pb-4 text-sm text-muted-foreground md:grid">
            <span>Yêu cầu trong JD</span>
            <span />
            <span>Căn cứ từ ứng viên</span>
          </div>

          <ul className="divide-y divide-border border-t border-border">
            {JD_REQUIREMENTS.map((item, idx) => {
              const isRevealed = revealStep > idx;
              return (
                <li
                  key={item.requirement}
                  className="grid items-center gap-3 py-6 md:grid-cols-[1fr_6rem_1.3fr] md:gap-0"
                >
                  <p className="text-lg font-medium">{item.requirement}</p>

                  <div className="hidden h-px items-center md:flex" data-on={isRevealed}>
                    <span
                      className={`connector h-px w-full ${
                        CONNECTOR_COLOR[item.status]
                      }`}
                    />
                  </div>

                  <div
                    className={`flex flex-col gap-2 transition-all duration-700 md:flex-row md:items-center md:justify-between md:gap-6 ${
                      isRevealed ? "opacity-100" : "opacity-0 translate-x-3"
                    }`}
                  >
                    <div>
                      <p
                        className={
                          item.status === "missing"
                            ? "text-muted-foreground"
                            : ""
                        }
                      >
                        {item.evidence}
                      </p>
                      {item.source !== "—" && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.source}
                        </p>
                      )}
                    </div>

                    <StatusBadge status={item.status} />
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="mt-6 text-xs text-muted-foreground">Dữ liệu minh họa.</p>
        </div>
      </div>
    </section>
  );
}

// Rubric Report Section
function RubricReportSection() {
  const { ref, inView } = useInView();
  const revealStep = useSequentialReveal(inView, 3, 320, 140);

  return (
    <section id="report" className="py-24 md:py-36">
      <div className="container-page grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Bảng điểm đánh giá</p>
          <h2 className="display mt-4 text-4xl md:text-5xl">
            Tổng hợp kết quả phỏng vấn
          </h2>
          <p className="mt-5 max-w-sm text-muted-foreground">
            Vài tiêu chí, nhận xét ngắn và trích dẫn đi kèm — để hội đồng tuyển dụng cùng nhìn vào một căn cứ.
          </p>
        </div>

        <div
          ref={ref}
          className="rounded-sm bg-paper p-7 shadow-[var(--shadow-float)] md:p-12"
        >
          {/* Header Document */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-foreground pb-5">
            <div>
              <p className="text-xs text-muted-foreground">
                Báo cáo đánh giá · Bản minh họa
              </p>
              <p className="mt-1 text-xl font-semibold">{CANDIDATE.name}</p>
              <p className="text-sm text-muted-foreground">
                {CANDIDATE.role} · Vòng 2
              </p>
            </div>
            <p className="text-sm text-muted-foreground">1 câu hỏi hành vi</p>
          </div>

          {/* Evaluations List */}
          <div className="divide-y divide-border">
            {REPORT_EVALUATIONS.map((evalItem, idx) => (
              <div
                key={evalItem.criterion}
                className="reveal py-6"
                data-in={revealStep >= 1}
                style={{ "--i": idx }}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">{evalItem.criterion}</h3>
                  <StatusBadge status={evalItem.status} />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {evalItem.comment}
                </p>
                <blockquote
                  className={`mt-3 border-l-2 border-evidence-strong pl-3 text-sm transition-opacity duration-700 ${
                    revealStep >= 2 ? "opacity-100" : "opacity-0"
                  }`}
                  style={{ transitionDelay: `${idx * 140}ms` }}
                >
                  “{evalItem.quote}”
                </blockquote>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div
            className={`mt-2 rounded-md bg-secondary p-5 transition-all duration-700 ${
              revealStep >= 3 ? "opacity-100" : "opacity-0 translate-y-2"
            }`}
          >
            <p className="text-sm font-semibold">Tóm tắt</p>
            <p className="mt-1.5 text-sm leading-relaxed">
              Hai tiêu chí có căn cứ rõ từ câu trả lời. Đề xuất vòng sau hỏi thêm về số liệu chất lượng sau phát hành.
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              Báo cáo hỗ trợ thảo luận, không thay thế quyết định của người phỏng vấn.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// Post-Interview Discussion Benefits Section
function PostInterviewSection() {
  const { ref, inView } = useInView();

  return (
    <section className="pb-24 md:pb-36">
      <div
        ref={ref}
        className="container-page grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-20"
      >
        <div
          className={`reveal-clip aspect-[3/2] overflow-hidden rounded-2xl ${
            inView ? "in-view" : ""
          }`}
          data-in={inView}
        >
          <img
            src={TEAM_REVIEW_IMG}
            alt="Hai người phỏng vấn cùng xem lại ghi chú đánh giá"
            width={1536}
            height={1024}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>

        <div data-in={inView}>
          <h2 className="display text-3xl md:text-4xl">
            Dành cho những buổi thảo luận sau phỏng vấn.
          </h2>

          <dl className="mt-10 space-y-7">
            {POST_INTERVIEW_POINTS.map((pt, idx) => (
              <div
                key={pt.n}
                className="reveal grid grid-cols-[2.5rem_1fr]" data-in={inView}
                style={{ "--i": idx + 1 }}
              >
                <dt className="text-sm text-muted-foreground">{pt.n}</dt>
                <dd>
                  <p className="font-semibold">{pt.t}</p>
                  <p className="mt-1 text-muted-foreground">{pt.d}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

// FAQ Section
function FaqSection() {
  return (
    <section id="faq" className="border-t border-border py-24 md:py-32">
      <div className="container-page grid gap-10 md:grid-cols-[1fr_1.6fr]">
        <h2 className="display text-3xl md:text-4xl">Câu hỏi thường gặp</h2>

        <div className="divide-y divide-border border-y border-border">
          {FAQS.map((faq) => (
            <details key={faq.q} className="faq group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium focus-visible:outline-2 focus-visible:outline-ring">
                {faq.q}
                <Plus
                  size={18}
                  className="faq-icon shrink-0 transition-transform duration-300"
                  aria-hidden="true"
                />
              </summary>
              <p className="max-w-xl pb-6 leading-relaxed text-muted-foreground">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// Web-standard Multi-Column Footer
function LandingFooter() {
  const columns = [
    {
      title: "Tính năng",
      links: [
        { label: "Quy trình phỏng vấn", href: "#demo" },
        { label: "Phân tích STAR", href: "#star" },
        { label: "Đối chiếu CV & JD", href: "#jd-matching" },
        { label: "Bảng điểm đánh giá", href: "#report" },
      ],
    },
    {
      title: "Nền tảng",
      links: [
        { label: "Giới thiệu sản phẩm", to: "/san-pham" },
        { label: "Bảng giá dịch vụ", to: "/bang-gia" },
        { label: "Câu hỏi thường gặp", to: "/faq" },
        { label: "Đăng nhập hệ thống", to: "/login" },
      ],
    },
    {
      title: "Vai trò hỗ trợ",
      links: [
        { label: "Ứng viên luyện tập", to: "/login" },
        { label: "Nhà tuyển dụng (HR)", to: "/login" },
        { label: "Quản trị hệ thống", to: "/login" },
      ],
    },
  ];

  return (
    <footer className="border-t border-[#E5DBCE] bg-[#F0EBE3] text-[#4A4F5E]">
      <div className="container-page py-14 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <BrandLogo />
            <p className="max-w-sm text-sm leading-relaxed text-[#5D6272]">
              Nền tảng hỗ trợ luyện tập phỏng vấn AI, đối chiếu mức độ phù hợp CV với JD và đánh giá năng lực ứng viên toàn diện.
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-xs font-medium text-[#5D6272]">
              <span>support@interviewai.vn</span>
              <span>·</span>
              <span>Hà Nội, Việt Nam</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#292D3A]">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      {item.to ? (
                        <Link
                          to={item.to}
                          className="text-[#4A4F5E] transition-colors hover:text-[#555DA8]"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <a
                          href={item.href}
                          className="text-[#4A4F5E] transition-colors hover:text-[#555DA8]"
                        >
                          {item.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#E5DBCE] pt-6 text-xs text-[#5D6272] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Interview AI. Đã đăng ký bản quyền.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/faq" className="hover:text-[#555DA8] transition-colors">
              Điều khoản sử dụng
            </Link>
            <Link to="/faq" className="hover:text-[#555DA8] transition-colors">
              Chính sách bảo mật
            </Link>
            <Link to="/faq" className="hover:text-[#555DA8] transition-colors">
              Trung tâm hỗ trợ
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Main Landing Page Assembly
export default function LandingPage() {
  return (
    <div className="landing-root" data-theme="landing">
      <HeaderNav />

      <main>
        <HeroSection />
        <TransitionStatement />
        <InteractiveDemoSection />
        <StarSection />
        <JdMatchingSection />
        <RubricReportSection />
        <PostInterviewSection />
        <FaqSection />
      </main>

      <LandingFooter />
    </div>
  );
}
