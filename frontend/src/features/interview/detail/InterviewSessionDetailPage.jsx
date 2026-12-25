import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Bot, Loader2, Mic, Video } from "lucide-react";
import { MainLayout } from "../../../components/layout";
import { Button, ProgressLine, SectionCard, StateNoticeCard, StatusBadge } from "../../../components/ui";
import { createInterviewMediaObjectUrl, fetchInterviewReport } from "../../../api";

function clampScore(value) {
  const number = Number(value || 0);
  return Math.max(0, Math.min(100, Math.round(Number.isFinite(number) ? number : 0)));
}

function byQuestionId(items = []) {
  return items.reduce((acc, item) => {
    acc[item.question_id] = item;
    return acc;
  }, {});
}

function displayStatus(status) {
  const labels = {
    created: "Đã tạo",
    questions_generated: "Sẵn sàng phỏng vấn",
    in_progress: "Đang phỏng vấn",
    submitted: "Đã nộp",
    transcribing: "Đang chuyển giọng nói",
    evaluating: "Đang đánh giá",
    completed: "Hoàn tất",
    failed: "Thất bại",
    pending: "Đang chờ",
    processing: "Đang xử lý",
    skipped: "Bỏ qua",
    not_answered: "Chưa trả lời",
  };
  return labels[status] || status || "Chưa rõ";
}

function displaySessionType(type) {
  return type === "practice" ? "Luyện tập" : "Chính thức";
}

function ScoreRing({ score = 0, size = 136 }) {
  const pct = clampScore(score);
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const color = pct >= 80 ? "var(--color-success)" : "var(--color-primary)";

  return (
    <div className="relative mx-auto flex items-center justify-center" style={{ width: size, height: size }}>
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
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-extrabold text-[var(--color-text)]">{pct}</span>
        <span className="text-xs font-bold text-[var(--color-primary)]">/ 100</span>
      </div>
    </div>
  );
}

export default function InterviewSessionDetailPage() {
  const { sessionId: routeSessionId } = useParams();
  const [searchParams] = useSearchParams();
  const sessionId = routeSessionId || searchParams.get("sessionId") || searchParams.get("id");
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [mediaUrls, setMediaUrls] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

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
        const detail = await fetchInterviewReport({ sessionId });
        if (!cancelled) {
          setSession(detail);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || "Không thể tải chi tiết phỏng vấn.");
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

  const evaluation = session?.evaluation;
  const answerMap = byQuestionId(session?.answers || []);

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-end gap-3">
          <div className="flex items-center gap-2">
            {session ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  navigate(
                    session.session_type === "practice"
                      ? `/luyen-tap/${session.id}/ket-qua`
                      : `/phong-van/${session.id}/ket-qua`,
                  )
                }
              >
                Phân tích từng câu <ArrowUpRight size={14} />
              </Button>
            ) : null}
            <span className="rounded-full border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] px-3.5 py-1 text-xs font-bold font-mono text-[var(--color-primary)]">
              #{sessionId}
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center shadow-xs">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-[var(--color-primary)]" />
            <p className="mt-3 text-sm font-semibold text-[var(--color-text-muted)]">Đang tải hồ sơ phỏng vấn...</p>
          </div>
        ) : null}

        {!isLoading && error ? (
          <StateNoticeCard
            tone="error"
            title="Không thể mở chi tiết phiên"
            message={error}
            onBack={() => navigate(-1)}
          />
        ) : null}

        {!isLoading && session ? (
          <>
            <header className="rounded-3xl border border-[var(--color-primary-border)] bg-gradient-to-br from-[var(--color-primary-soft)] via-[var(--color-surface)] to-[var(--color-surface)] p-6 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={session.status === "completed" ? "active" : "reviewing"}>
                      {displayStatus(session.status)}
                    </StatusBadge>
                    <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-0.5 text-xs font-bold text-[var(--color-text)]">
                      {displaySessionType(session.session_type)}
                    </span>
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">
                    {session.job_posting?.title || session.practice_config?.target_role || "Hồ sơ phiên phỏng vấn"}
                  </h1>
                </div>
              </div>
            </header>

            <section className="grid gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
              <aside className="space-y-5">
                <SectionCard title="Điểm đánh giá tổng hợp">
                  <div className="py-2">
                    <ScoreRing score={evaluation?.overall_score} />
                  </div>

                  <div className="mt-5 space-y-3.5 border-t border-[var(--color-border)] pt-5">
                    <ProgressLine label="Giao tiếp & Ứng xử" value={clampScore(evaluation?.communication_score)} />
                    <ProgressLine label="Năng lực chuyên môn" value={clampScore(evaluation?.technical_score)} />
                    <ProgressLine label="Độ khớp yêu cầu" value={clampScore(evaluation?.jd_alignment_score)} />
                  </div>
                </SectionCard>

                <SectionCard title="Thông tin phiên">
                  <div className="grid gap-2.5 text-xs">
                    {[
                      ["Loại phiên", displaySessionType(session.session_type)],
                      ["Tổng câu hỏi", session.questions?.length || 0],
                      ["Đã trả lời", session.answers?.length || 0],
                    ].map(([label, val]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3.5 py-2.5"
                      >
                        <span className="font-semibold text-[var(--color-text-muted)]">{label}</span>
                        <strong className="font-bold text-[var(--color-text)]">{val}</strong>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </aside>

              <section className="space-y-6">
                <SectionCard
                  title="Nhận xét tổng hợp từ AI"
                  icon={<Bot className="h-5 w-5 shrink-0 text-[var(--color-primary)]" />}
                >
                  <p className="text-sm leading-7 text-[var(--color-text)]">
                    {evaluation?.evaluation?.summary ||
                      evaluation?.evaluation?.hiring_recommendation ||
                      "Chưa có đánh giá tổng hợp."}
                  </p>
                </SectionCard>

                <SectionCard title="Bản ghi từng câu trả lời">
                  <div className="space-y-4">
                    {(session.questions || []).map((question, index) => {
                      const answer = answerMap[question.id];
                      const videoUrl = answer ? mediaUrls[`video-${answer.id}`] : "";
                      const audioUrl = answer ? mediaUrls[`audio-${answer.id}`] : "";
                      return (
                        <article
                          key={question.id}
                          className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xs"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border)] pb-3.5">
                            <div className="flex items-start gap-3">
                              <span className="grid h-7 shrink-0 place-items-center rounded-full bg-[var(--color-primary-soft)] px-3 text-xs font-bold text-[var(--color-primary)]">
                                Câu {index + 1}
                              </span>
                              <h4 className="text-sm font-bold leading-relaxed text-[var(--color-text)]">
                                {question.question_text}
                              </h4>
                            </div>
                            <StatusBadge status={answer?.transcription_status === "completed" ? "active" : "reviewing"}>
                              {displayStatus(answer?.transcription_status || "not_answered")}
                            </StatusBadge>
                          </div>

                          <div className="mt-4 grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
                            <div>
                              {videoUrl ? (
                                <video
                                  src={videoUrl}
                                  controls
                                  className="aspect-video w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] object-cover"
                                />
                              ) : audioUrl ? (
                                <div className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
                                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                                    <Mic size={18} />
                                  </span>
                                  <audio src={audioUrl} controls className="w-full" />
                                </div>
                              ) : (
                                <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--color-border)] bg-gradient-to-br from-[var(--color-primary-soft)] to-[var(--color-surface-muted)] text-xs font-semibold text-[var(--color-text-muted)]">
                                  <Video size={18} className="text-[var(--color-primary)]" />
                                  <span>Chưa có bản ghi media</span>
                                </div>
                              )}
                            </div>

                            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
                              <p className="whitespace-pre-line text-sm leading-7 text-[var(--color-text)]">
                                {answer?.transcript ||
                                  answer?.transcription_error ||
                                  "Bản ghi lời nói chưa sẵn sàng."}
                              </p>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </SectionCard>
              </section>
            </section>
          </>
        ) : null}
      </div>
    </MainLayout>
  );
}
