import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Award,
  BarChart3,
  CheckCircle2,
  Compass,
  Crown,
  Loader2,
  MessageSquareCode,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, SectionCard, StateNoticeCard } from "../components/ui";
import { compareInterviewSessions } from "../api";

function clampScore(val) {
  const num = Number(val || 0);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function CandidateScoreRing({ score = 0, isLeader = false, size = 76 }) {
  const pct = clampScore(score);
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isLeader ? "var(--color-success)" : "var(--color-primary)"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-extrabold text-[var(--color-text)]">{pct}</span>
      </div>
    </div>
  );
}

const BAR_PALETTE = [
  "var(--color-primary)",
  "#0ea5e9",
  "#10b981",
  "#8b5cf6",
];

export default function InterviewComparisonPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionIdsStr = searchParams.get("sessionIds") || searchParams.get("ids");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [activeMatrixTab, setActiveMatrixTab] = useState("technical");
  const [loadStep, setLoadStep] = useState(1);

  const sessionIds = useMemo(() => {
    if (!sessionIdsStr) return [];
    return sessionIdsStr.split(",").map(Number).filter(Boolean);
  }, [sessionIdsStr]);

  const loadComparison = async () => {
    if (sessionIds.length < 2) {
      setError("Vui lòng chọn ít nhất 2 phiên phỏng vấn để đối chiếu.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError("");
    setLoadStep(1);

    const stepInterval = setInterval(() => {
      setLoadStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 1800);

    try {
      const response = await compareInterviewSessions({ sessionIds });
      setResult(response);
    } catch (err) {
      setError(err?.message || "Không thể tải báo cáo so sánh phiên phỏng vấn.");
    } finally {
      clearInterval(stepInterval);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadComparison();
  }, [sessionIdsStr]);

  const candidates = Array.isArray(result?.candidates) ? result.candidates : [];
  const topSessionId = useMemo(() => {
    if (!candidates.length) return null;
    return [...candidates].sort((a, b) => Number(b.overall_score || 0) - Number(a.overall_score || 0))[0]?.session_id;
  }, [candidates]);

  if (isLoading) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-lg py-12">
          <div className="rounded-3xl border border-[var(--color-primary-border)] bg-[var(--color-surface)] p-7 shadow-md">
            <div className="flex flex-col items-center text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <Loader2 className="h-7 w-7 animate-spin" />
              </span>
              <h2 className="mt-4 text-lg font-bold text-[var(--color-text)]">Đang tổng hợp bảng đối chiếu</h2>
            </div>

            <div className="mt-6 space-y-3">
              {[
                "Thu thập điểm số và bản ghi các phiên phỏng vấn",
                "Đối chiếu chuyên môn, giao tiếp và độ khớp JD",
                "Xây dựng biểu đồ so sánh và khuyến nghị",
              ].map((label, index) => {
                const step = index + 1;
                const active = loadStep >= step;
                const done = loadStep > step;
                return (
                  <div
                    key={label}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
                      done
                        ? "border-emerald-500/30 bg-emerald-500/10"
                        : active
                          ? "border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface-muted)]"
                    }`}
                  >
                    <span
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                        done
                          ? "bg-[var(--color-success)] text-white"
                          : active
                            ? "bg-[var(--color-primary)] text-white"
                            : "bg-[var(--color-surface)] text-[var(--color-text-muted)]"
                      }`}
                    >
                      {done ? "✓" : step}
                    </span>
                    <span
                      className={`text-sm ${
                        active ? "font-bold text-[var(--color-text)]" : "font-medium text-[var(--color-text-muted)]"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="py-10">
          <StateNoticeCard
            tone="error"
            title="Không thể thực hiện đối chiếu"
            message={error}
            onBack={() => navigate(-1)}
            onRetry={loadComparison}
          />
        </div>
      </MainLayout>
    );
  }

  if (!result) return null;

  const leader = candidates.find((c) => c.session_id === topSessionId);
  const comparisonMetrics = [
    { key: "overall_score", label: "Tổng điểm" },
    { key: "technical_score", label: "Chuyên môn" },
    { key: "communication_score", label: "Giao tiếp" },
    { key: "jd_alignment_score", label: "Khớp JD" },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">
            Đối chiếu kết quả phỏng vấn
          </h1>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] px-3.5 py-1.5 text-xs font-bold text-[var(--color-primary)]">
            <BarChart3 size={14} /> {candidates.length} phiên đối chiếu
          </span>
        </div>

        <section className="rounded-3xl border border-[var(--color-primary-border)] bg-gradient-to-br from-[var(--color-primary-soft)] via-[var(--color-surface)] to-[var(--color-surface)] p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <img
                src="/illustrations/candidate-compare-3d.jpg"
                alt="Đối chiếu ứng viên 3D"
                className="hidden sm:block h-16 w-16 shrink-0 rounded-2xl border border-[var(--color-primary-border)] object-cover shadow-xs"
              />
              <div className="space-y-1.5">
                <h2 className="text-base font-bold text-[var(--color-text)]">Nhận định tổng quan từ AI</h2>
                <p className="text-sm leading-7 text-[var(--color-text)]">{result.comparison_summary}</p>
              </div>
            </div>

            {leader ? (
              <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
                <Crown size={20} className="text-[var(--color-success)]" />
                <div>
                  <span className="block text-xs font-semibold text-[var(--color-success)]">Điểm cao nhất</span>
                  <strong className="text-sm font-extrabold text-[var(--color-text)]">
                    {leader.name} ({clampScore(leader.overall_score)}/100)
                  </strong>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {candidates.length > 0 ? (
          <SectionCard title="Biểu đồ đối chiếu năng lực">
            <div className="grid gap-5 md:grid-cols-2">
              {comparisonMetrics.map((metric) => (
                <div
                  key={metric.key}
                  className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4"
                >
                  <h3 className="mb-3 text-sm font-bold text-[var(--color-text)]">{metric.label}</h3>
                  <div className="space-y-3">
                    {candidates.map((cand, idx) => {
                      const val = clampScore(cand[metric.key]);
                      const barColor = BAR_PALETTE[idx % BAR_PALETTE.length];
                      return (
                        <div key={`${metric.key}-${cand.session_id}`} className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="truncate text-[var(--color-text)]">
                              {cand.name} <span className="font-mono text-[var(--color-text-muted)]">#{cand.session_id}</span>
                            </span>
                            <span className="text-[var(--color-text)]">{val}%</span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-surface)]">
                            <div
                              className="h-full rounded-full transition-all duration-700"
                              style={{ width: `${val}%`, background: barColor }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        ) : null}

        <section className={`grid items-stretch gap-5 ${candidates.length >= 3 ? "lg:grid-cols-3" : "md:grid-cols-2"}`}>
          {candidates.map((candidate) => {
            const isLeader = candidate.session_id === topSessionId;
            return (
              <article
                key={candidate.session_id}
                className={`flex flex-col justify-between rounded-3xl border p-6 shadow-sm transition ${
                  isLeader
                    ? "border-[var(--color-primary)] bg-[var(--color-surface)] ring-2 ring-[var(--color-primary-soft)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface)]"
                }`}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-base font-extrabold text-[var(--color-primary)]">
                        {(candidate.name || "U").charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-base font-bold text-[var(--color-text)]">{candidate.name}</h3>
                          {isLeader ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-[var(--color-success)]">
                              <Crown size={12} /> Dẫn đầu
                            </span>
                          ) : null}
                        </div>
                        <span className="font-mono text-xs font-semibold text-[var(--color-text-muted)]">
                          Phiên #{candidate.session_id}
                        </span>
                      </div>
                    </div>

                    <CandidateScoreRing score={candidate.overall_score} isLeader={isLeader} />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    {[
                      { label: "Chuyên môn", val: candidate.technical_score },
                      { label: "Giao tiếp", val: candidate.communication_score },
                      { label: "Khớp JD", val: candidate.jd_alignment_score },
                    ].map((score) => (
                      <div
                        key={score.label}
                        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3"
                      >
                        <div className="text-base font-extrabold text-[var(--color-text)]">{clampScore(score.val)}%</div>
                        <div className="mt-0.5 text-xs font-semibold text-[var(--color-text-muted)]">{score.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-3">
                    <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                      <h4 className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-success)]">
                        <CheckCircle2 className="h-4 w-4" /> Điểm mạnh
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--color-text)]">
                        {(candidate.strengths || []).map((str, strIdx) => (
                          <li key={strIdx} className="flex items-start gap-2">
                            <span className="mt-0.5 font-bold text-[var(--color-success)]">•</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-3.5">
                      <h4 className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-warning)]">
                        <AlertTriangle className="h-4 w-4" /> Cần cải thiện
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--color-text)]">
                        {(candidate.weaknesses || []).map((weak, weakIdx) => (
                          <li key={weakIdx} className="flex items-start gap-2">
                            <span className="mt-0.5 font-bold text-[var(--color-warning)]">•</span>
                            <span>{weak}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 text-xs leading-relaxed text-[var(--color-text)]">
                    <strong className="mb-1 block font-bold text-[var(--color-text)]">Độ phù hợp vị trí</strong>
                    <p className="text-[var(--color-text-muted)]">{candidate.jd_fit_analysis}</p>
                  </div>
                </div>

                <div className="mt-5 border-t border-[var(--color-border)] pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-center"
                    onClick={() => navigate(`/phong-van/${candidate.session_id}/chi-tiet`)}
                  >
                    Xem hồ sơ phiên #{candidate.session_id} <ArrowUpRight size={14} />
                  </Button>
                </div>
              </article>
            );
          })}
        </section>

        {result.comparison_matrix ? (
          <SectionCard title="Ma trận đối chiếu chuyên sâu">
            <div className="space-y-4">
              <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1.5">
                {[
                  { id: "technical", label: "Chuyên môn", icon: MessageSquareCode },
                  { id: "communication", label: "Giao tiếp", icon: Award },
                  { id: "problem_solving", label: "Giải quyết vấn đề", icon: Compass },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeMatrixTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveMatrixTab(tab.id)}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                        isActive
                          ? "bg-[var(--color-primary)] text-white shadow-xs"
                          : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-5 text-sm leading-7 text-[var(--color-text)]">
                {activeMatrixTab === "technical" ? (
                  <p className="whitespace-pre-line">{result.comparison_matrix.technical_depth}</p>
                ) : null}
                {activeMatrixTab === "communication" ? (
                  <p className="whitespace-pre-line">{result.comparison_matrix.communication}</p>
                ) : null}
                {activeMatrixTab === "problem_solving" ? (
                  <p className="whitespace-pre-line">{result.comparison_matrix.problem_solving}</p>
                ) : null}
              </div>
            </div>
          </SectionCard>
        ) : null}

        <SectionCard title="Khuyến nghị quyết định">
          <div className="flex items-start gap-3.5 rounded-2xl border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] p-5">
            <Award className="mt-0.5 h-6 w-6 shrink-0 text-[var(--color-primary)]" />
            <p className="whitespace-pre-line text-sm font-medium leading-7 text-[var(--color-text)]">
              {result.final_verdict}
            </p>
          </div>
        </SectionCard>
      </div>
    </MainLayout>
  );
}
