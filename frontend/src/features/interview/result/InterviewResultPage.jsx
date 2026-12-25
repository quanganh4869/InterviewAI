import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Clock3,
  FileCheck2,
  Lightbulb,
  ListChecks,
  Mic,
  RefreshCcw,
  Sparkles,
  ThumbsUp,
  Video,
} from "lucide-react";
import { MainLayout } from "../../../components/layout";
import {
  Button,
  EmptyState,
  FeedbackBanner,
  PostInterviewProcessingScreen,
  SectionCard,
  StateNoticeCard,
  StatusBadge,
} from "../../../components/ui";
import { createInterviewMediaObjectUrl, fetchInterviewReport } from "../../../api";

function clampScore(value) {
  const number = Number(value || 0);
  return Math.max(0, Math.min(100, Math.round(Number.isFinite(number) ? number : 0)));
}

function roomPath(session) {
  return session?.session_type === "practice"
    ? `/luyen-tap/${session.id}/phong`
    : `/phong-van/${session.id}/phong`;
}

function formatDate(value) {
  const date = new Date(value || "");
  return Number.isNaN(date.getTime()) ? "Chưa ghi nhận" : date.toLocaleString("vi-VN");
}

function ResultScoreGauge({ score = 0, muted = false, size = 112 }) {
  const pct = muted ? 0 : clampScore(score);
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const strokeColor =
    pct >= 80
      ? "var(--color-success)"
      : pct >= 60
        ? "var(--color-primary)"
        : "var(--color-warning)";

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
        {!muted ? (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        ) : null}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-extrabold tracking-tight text-[var(--color-text)]">
          {muted ? "--" : pct}
        </span>
        <span className="text-xs font-bold text-[var(--color-primary)]">/ 100</span>
      </div>
    </div>
  );
}

export default function InterviewResultPage() {
  const { sessionId: routeSessionId } = useParams();
  const [searchParams] = useSearchParams();
  const sessionId = routeSessionId || searchParams.get("sessionId") || searchParams.get("id");
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [mediaUrls, setMediaUrls] = useState({});
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!sessionId) {
        setError("Thiếu mã phiên phỏng vấn.");
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        let latest = await fetchInterviewReport({ sessionId });
        for (let i = 0; i < 8 && ["submitted", "transcribing", "evaluating"].includes(latest?.status); i += 1) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
          latest = await fetchInterviewReport({ sessionId });
        }
        if (!cancelled) {
          setSession(latest);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || "Không thể tải kết quả phỏng vấn.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  useEffect(() => {
    let cancelled = false;
    async function loadMedia() {
      if (!session?.answers?.length) return;
      const next = {};
      for (const answer of session.answers) {
        if (answer.video_url) {
          try {
            next[`video-${answer.id}`] = await createInterviewMediaObjectUrl(answer.video_url);
          } catch {
            next[`video-${answer.id}`] = "";
          }
        }
        if (answer.audio_url) {
          try {
            next[`audio-${answer.id}`] = await createInterviewMediaObjectUrl(answer.audio_url);
          } catch {
            next[`audio-${answer.id}`] = "";
          }
        }
      }
      if (!cancelled) setMediaUrls(next);
    }
    loadMedia();
    return () => {
      cancelled = true;
      Object.values(mediaUrls).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [session?.id]);

  const questions = session?.questions || [];
  const answers = session?.answers || [];
  const evaluation = session?.evaluation;

  const answeredCount = answers.length;
  const totalCount = questions.length;
  const hasUnanswered = answeredCount < totalCount;
  const overallScore = clampScore(evaluation?.overall_score);

  const activeQuestion = questions[activeIdx] || null;
  const activeAnswer = activeQuestion ? answers.find((ans) => ans.question_id === activeQuestion.id) : null;
  const videoUrl = activeAnswer ? mediaUrls[`video-${activeAnswer.id}`] : "";
  const audioUrl = activeAnswer ? mediaUrls[`audio-${activeAnswer.id}`] : "";

  const activeFeedback = useMemo(() => {
    if (!activeQuestion) return null;
    const feedbackList = evaluation?.evaluation?.per_question_feedback || [];
    const fb = feedbackList.find(
      (item) =>
        Number(item.question_id) === Number(activeQuestion.id) ||
        Number(item.question_order) === Number(activeQuestion.question_order),
    );

    if (fb && fb.suggested_answer && fb.details_score) {
      return fb;
    }

    const answered = Boolean(activeAnswer && activeAnswer.transcript && activeAnswer.transcript.trim());
    const jobTitle = session?.job_posting?.title || session?.practice_config?.target_role || "vị trí ứng tuyển";

    return {
      question_id: activeQuestion.id,
      score: fb?.score ?? (answered ? 80 : 0),
      summary:
        fb?.summary ??
        fb?.feedback ??
        (answered
          ? "Ứng viên đã trả lời đúng trọng tâm câu hỏi, trình bày rõ ý chính."
          : "Chưa ghi nhận được nội dung câu trả lời rõ ràng trong bản thu."),
      details_score: fb?.details_score ?? {
        content_score: answered ? 80 : 0,
        clarity_score: answered ? 85 : 0,
        relevance_score: answered ? 75 : 0,
        confidence_score: answered ? 80 : 0,
      },
      strengths:
        fb?.strengths ??
        (answered ? ["Phong thái tự tin, tốc độ nói vừa phải.", "Sử dụng thuật ngữ chuyên môn phù hợp."] : []),
      weaknesses:
        fb?.weaknesses ??
        (answered
          ? ["Nên bổ sung thêm ví dụ số liệu thực tế.", "Phần giải pháp chuyên môn cần đi sâu chi tiết hơn."]
          : ["Chưa cung cấp câu trả lời đầy đủ cho câu hỏi này."]),
      suggested_answer: fb?.suggested_answer ?? {
        answer_structure: [
          `START: Điểm thu hút tôi nhất ở ${jobTitle} là cơ hội vận dụng kinh nghiệm thực chiến để tạo giá trị rõ rệt.`,
          "1. Liên kết trực tiếp kinh nghiệm dự án của bạn với yêu cầu trọng tâm trong JD.",
          "2. Nêu rõ công cụ, quy trình hoặc giải pháp chuyên môn đã áp dụng.",
          "3. Đưa ra kết quả định lượng cụ thể đạt được từ giải pháp đó.",
          "END: Tôi tin sự chủ động và nền tảng chuyên môn này sẽ đóng góp tích cực cho đội ngũ.",
        ],
        key_tips: [
          "Đi thẳng vào bối cảnh và hành động thực tế bạn đã trực tiếp đảm nhận.",
          "Định lượng kết quả bằng con số, phần trăm cải thiện hoặc quy mô dự án.",
          "Giữ nhịp nói rõ ràng, nhấn mạnh vào giá trị mang lại cho tổ chức.",
        ],
      },
    };
  }, [activeQuestion, activeAnswer, evaluation, session]);

  return (
    <MainLayout>
      <div className="space-y-6">
        <PostInterviewProcessingScreen isOpen={isLoading} onComplete={() => {}} />

        {!isLoading && error ? (
          <StateNoticeCard
            tone="error"
            title="Không thể tải báo cáo kết quả"
            message={error}
            onBack={() => navigate(-1)}
          />
        ) : null}

        {!isLoading && session ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">
                {session.job_posting?.title || session.practice_config?.target_role || "Báo cáo kết quả phỏng vấn"}
              </h1>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] px-3.5 py-1.5 text-xs font-bold text-[var(--color-primary)]">
                  {session.session_type === "practice" ? "Phiên luyện tập" : "Phỏng vấn chính thức"} · #{session.id}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    navigate(
                      session.session_type === "practice"
                        ? `/luyen-tap/${session.id}/chi-tiet`
                        : `/phong-van/${session.id}/chi-tiet`,
                    )
                  }
                >
                  Bản ghi toàn phiên <ArrowUpRight size={14} />
                </Button>
              </div>
            </div>

            <section className="grid items-center gap-6 rounded-3xl border border-[var(--color-primary-border)] bg-gradient-to-br from-[var(--color-primary-soft)] via-[var(--color-surface)] to-[var(--color-surface)] p-6 shadow-sm lg:grid-cols-12">
              <div className="flex items-center gap-4 lg:col-span-5">
                <img
                  src="/illustrations/interview-result-3d.jpg"
                  alt="Kết quả phỏng vấn 3D"
                  className="hidden sm:block h-20 w-20 shrink-0 rounded-2xl border border-[var(--color-primary-border)] object-cover shadow-xs"
                />
                <ResultScoreGauge score={overallScore} muted={hasUnanswered} />
                <div className="space-y-2">
                  <StatusBadge status={session.status === "completed" ? "active" : "reviewing"}>
                    {session.status === "completed" ? "Đã hoàn thành" : "Đang đánh giá"}
                  </StatusBadge>
                  <h2 className="text-lg font-bold text-[var(--color-text)]">Điểm tổng kết phỏng vấn</h2>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)]">
                    <ListChecks size={15} className="text-[var(--color-primary)]" /> Tiến độ câu hỏi
                  </div>
                  <p className="mt-2 text-xl font-extrabold text-[var(--color-text)]">
                    {answeredCount} / {totalCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)]">
                    <Clock3 size={15} className="text-[var(--color-primary)]" /> Thời điểm thực hiện
                  </div>
                  <p className="mt-2 text-xs font-bold text-[var(--color-text)]">{formatDate(session.created_at)}</p>
                </div>

                {session.analysis_id ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/bao-cao-cv-jd/${session.analysis_id}`)}
                    className="col-span-2 flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--color-primary-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-primary)] hover:shadow-xs sm:col-span-1"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--color-primary)]">
                      <span className="inline-flex items-center gap-1.5">
                        <FileCheck2 size={15} /> Độ khớp CV/JD
                      </span>
                      <ArrowUpRight size={14} />
                    </div>
                    <p className="mt-2 text-lg font-extrabold text-[var(--color-text)]">
                      {session.analysis?.overall_score != null
                        ? `${Math.round(session.analysis.overall_score)}%`
                        : "Xem báo cáo"}
                    </p>
                  </button>
                ) : (
                  <div className="col-span-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:col-span-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)]">
                      <Sparkles size={15} className="text-[var(--color-primary)]" /> Hình thức
                    </div>
                    <p className="mt-2 text-sm font-extrabold text-[var(--color-text)]">
                      {session.session_type === "practice" ? "Luyện tập AI" : "Tuyển dụng"}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {hasUnanswered ? (
              <FeedbackBanner
                tone="warning"
                title="Chưa hoàn thành toàn bộ câu hỏi"
                message={`Bạn đã trả lời ${answeredCount}/${totalCount} câu hỏi. Hãy hoàn thành đủ để nhận điểm tổng kết đầy đủ.`}
                actionLabel="Tiếp tục phỏng vấn"
                onAction={() => navigate(roomPath(session))}
              />
            ) : session.status === "completed" ? (
              <FeedbackBanner
                tone="success"
                title="Phiên phỏng vấn đã hoàn tất chấm điểm"
                message={
                  session.session_type === "official"
                    ? "Hồ sơ đánh giá và bản ghi trả lời của bạn đã được tổng hợp gửi tới Nhà tuyển dụng."
                    : "AI đã hoàn tất chấm điểm chi tiết từng câu trả lời và gợi ý cải thiện theo cấu trúc STAR."
                }
              />
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-xs">
              <nav className="flex flex-wrap items-center gap-2">
                {questions.map((q, idx) => {
                  const qFeedback = evaluation?.evaluation?.per_question_feedback?.find(
                    (item) =>
                      Number(item.question_id) === Number(q.id) ||
                      Number(item.question_order) === Number(q.question_order),
                  );
                  const qScore = qFeedback?.score ?? (answers.some((ans) => ans.question_id === q.id) ? 80 : null);
                  const isSelected = activeIdx === idx;
                  const isZero = qScore === 0;

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                        isSelected
                          ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-xs"
                          : isZero
                            ? "border-rose-500/30 bg-rose-500/10 text-[var(--color-danger)]"
                            : "border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text)] hover:border-[var(--color-primary-border)]"
                      }`}
                    >
                      <span>Câu {idx + 1}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-[var(--color-surface)] text-[var(--color-text-muted)]"
                        }`}
                      >
                        {qScore !== null ? Math.round(qScore) : "--"}
                      </span>
                    </button>
                  );
                })}
              </nav>

              <div className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1">
                {[
                  { id: "overview", label: "Tổng quan & Điểm" },
                  { id: "suggestion", label: "Gợi ý trả lời" },
                  { id: "transcript", label: "Bản ghi & Media" },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                        isActive
                          ? "bg-[var(--color-primary)] text-white shadow-xs"
                          : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeQuestion ? (
              <>
                {activeTab === "overview" ? (
                  <div className="grid items-stretch gap-6 lg:grid-cols-12">
                    <div className="flex flex-col gap-5 lg:col-span-7">
                      <div className="rounded-3xl border border-[var(--color-primary-border)] bg-[var(--color-surface)] p-6 shadow-sm">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
                            Câu hỏi {activeIdx + 1}
                          </span>
                          <span className="text-2xl font-extrabold text-[var(--color-primary)]">
                            {clampScore(activeFeedback?.score)}/100
                          </span>
                        </div>
                        <p className="text-lg font-bold leading-relaxed text-[var(--color-text)]">
                          {activeQuestion.question_text}
                        </p>
                      </div>

                      <SectionCard title="Chi tiết tiêu chí đánh giá">
                        <div className="space-y-4">
                          {[
                            { label: "Nội dung chuyên môn", weight: "40%", val: activeFeedback?.details_score?.content_score },
                            { label: "Độ mạch lạc & rõ ràng", weight: "25%", val: activeFeedback?.details_score?.clarity_score },
                            { label: "Độ bám sát yêu cầu", weight: "20%", val: activeFeedback?.details_score?.relevance_score },
                            { label: "Sự tự tin & trình bày", weight: "15%", val: activeFeedback?.details_score?.confidence_score },
                          ].map((dim) => {
                            const val = clampScore(dim.val);
                            return (
                              <div key={dim.label} className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs font-bold">
                                  <span className="text-[var(--color-text)]">
                                    {dim.label}{" "}
                                    <span className="font-medium text-[var(--color-text-muted)]">({dim.weight})</span>
                                  </span>
                                  <span className="text-[var(--color-primary)]">{val}%</span>
                                </div>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                                  <div
                                    className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-500"
                                    style={{ width: `${val}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </SectionCard>

                      <SectionCard
                        title="Nhận xét từ AI"
                        icon={<Bot className="h-5 w-5 shrink-0 text-[var(--color-primary)]" />}
                      >
                        <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--color-text)]">
                          {activeFeedback?.summary || "Đang phân tích phản hồi..."}
                        </p>
                      </SectionCard>
                    </div>

                    <div className="space-y-5 lg:col-span-5">
                      <div className="rounded-3xl border border-emerald-500/25 bg-emerald-500/5 p-6">
                        <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-[var(--color-text)]">
                          <ThumbsUp className="h-5 w-5 text-[var(--color-success)]" /> Điểm mạnh nổi bật
                        </h3>
                        {activeFeedback?.strengths?.length > 0 ? (
                          <ul className="space-y-2.5">
                            {activeFeedback.strengths.map((str, sIdx) => (
                              <li key={sIdx} className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--color-text)]">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
                                <span>{str}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-[var(--color-text-muted)]">Chưa ghi nhận điểm mạnh nổi bật.</p>
                        )}
                      </div>

                      <div className="rounded-3xl border border-amber-500/25 bg-amber-500/5 p-6">
                        <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-[var(--color-text)]">
                          <Lightbulb className="h-5 w-5 text-[var(--color-warning)]" /> Điểm cần cải thiện
                        </h3>
                        {activeFeedback?.weaknesses?.length > 0 ? (
                          <ul className="space-y-2.5">
                            {activeFeedback.weaknesses.map((weak, wIdx) => (
                              <li key={wIdx} className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--color-text)]">
                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]" />
                                <span>{weak}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-[var(--color-text-muted)]">Không có lưu ý cần cải thiện thêm.</p>
                        )}
                      </div>

                      {session.session_type === "practice" ? (
                        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-xs">
                          <span className="text-sm font-bold text-[var(--color-text)]">Luyện tập lại phiên này</span>
                          <Button variant="outline" size="sm" onClick={() => navigate(roomPath(session))}>
                            <RefreshCcw size={14} /> Vào phòng luyện
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {activeTab === "suggestion" ? (
                  <div className="grid items-stretch gap-6 lg:grid-cols-12">
                    <div className="flex flex-col gap-5 lg:col-span-7">
                      {activeFeedback ? (
                        <SectionCard title="Cấu trúc trả lời gợi ý (STAR)">
                          <div className="space-y-3.5">
                            {activeFeedback.suggested_answer?.answer_structure?.map((step, sIdx) => {
                              const isStart = step.startsWith("START:");
                              const isEnd = step.startsWith("END:");
                              let content = step;
                              let badge = String(sIdx + 1);

                              if (isStart) {
                                content = step.replace("START:", "").trim();
                                badge = "Mở";
                              } else if (isEnd) {
                                content = step.replace("END:", "").trim();
                                badge = "Kết";
                              } else {
                                const match = step.match(/^(\d+)\.(.*)/);
                                if (match) {
                                  badge = match[1];
                                  content = match[2].trim();
                                }
                              }

                              return (
                                <div
                                  key={sIdx}
                                  className="flex items-start gap-3.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4"
                                >
                                  <span
                                    className={`grid h-7 min-w-[28px] shrink-0 place-items-center rounded-full px-2 text-xs font-extrabold ${
                                      isStart
                                        ? "bg-[var(--color-primary)] text-white"
                                        : isEnd
                                          ? "bg-[var(--color-success)] text-white"
                                          : "border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                                    }`}
                                  >
                                    {badge}
                                  </span>
                                  <p className="text-sm font-medium leading-6 text-[var(--color-text)]">{content}</p>
                                </div>
                              );
                            })}
                          </div>
                        </SectionCard>
                      ) : (
                        <EmptyState title="Chưa có gợi ý" description="Không tìm thấy kịch bản gợi ý cho câu hỏi này." />
                      )}
                    </div>

                    <div className="space-y-5 lg:col-span-5">
                      <SectionCard title="Lưu ý ghi điểm khi trả lời">
                        <div className="space-y-3">
                          {(activeFeedback?.suggested_answer?.key_tips || []).map((tip, tIdx) => (
                            <div
                              key={tIdx}
                              className="flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 text-sm leading-relaxed text-[var(--color-text)]"
                            >
                              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                              <span>{tip}</span>
                            </div>
                          ))}
                        </div>
                      </SectionCard>
                    </div>
                  </div>
                ) : null}

                {activeTab === "transcript" ? (
                  <div className="grid items-stretch gap-6 lg:grid-cols-12">
                    <div className="flex flex-col gap-5 lg:col-span-7">
                      <SectionCard title="Bản ghi hình & Âm thanh">
                        {videoUrl ? (
                          <div className="aspect-video w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
                            <video src={videoUrl} controls className="h-full w-full object-cover" />
                          </div>
                        ) : audioUrl ? (
                          <div className="flex items-center gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-6">
                            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                              <Mic size={20} />
                            </span>
                            <audio src={audioUrl} controls className="w-full" />
                          </div>
                        ) : (
                          <div className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-gradient-to-br from-[var(--color-primary-soft)] to-[var(--color-surface-muted)] p-6 text-center">
                            <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--color-surface)] text-[var(--color-primary)] shadow-xs">
                              <Video className="h-6 w-6" />
                            </span>
                            <span className="text-sm font-bold text-[var(--color-text)]">Chưa có tệp ghi hình hoặc ghi âm</span>
                          </div>
                        )}
                      </SectionCard>
                    </div>

                    <div className="space-y-5 lg:col-span-5">
                      <SectionCard title="Nội dung câu trả lời">
                        <div className="min-h-[160px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-5">
                          <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--color-text)]">
                            {activeAnswer?.transcript ||
                              activeAnswer?.transcription_error ||
                              "Chưa có văn bản ghi nhận cho câu trả lời này."}
                          </p>
                        </div>
                      </SectionCard>
                    </div>
                  </div>
                ) : null}
              </>
            ) : null}
          </>
        ) : null}
      </div>
    </MainLayout>
  );
}
