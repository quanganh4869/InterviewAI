import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Eye,
  FileText,
  GitCompare,
  Mail,
  Phone,
  UserRound,
  XCircle,
} from "lucide-react";
import {
  Badge,
  Button,
  DataTable,
  DataTableState,
  EmptyState,
  ProgressLine,
  SearchBar,
  SectionCard,
  Select,
  StatusBadge,
} from "../../../components/ui";

const EMAIL_TEMPLATES = {
  nextRound: {
    label: "Mời vòng tiếp theo",
    subject: "Thư mời tham gia vòng phỏng vấn tiếp theo",
    body:
      "Cảm ơn bạn đã hoàn thành phiên phỏng vấn AI. Dựa trên kết quả đánh giá, chúng tôi muốn mời bạn tham gia vòng phỏng vấn tiếp theo với bộ phận tuyển dụng.",
  },
  pass: {
    label: "Thông báo đạt yêu cầu",
    subject: "Kết quả phỏng vấn: Đạt yêu cầu",
    body:
      "Chúc mừng bạn đã đạt yêu cầu trong vòng phỏng vấn vừa qua. Bộ phận tuyển dụng sẽ liên hệ để trao đổi các bước tiếp theo.",
  },
  reject: {
    label: "Thông báo chưa phù hợp",
    subject: "Kết quả phỏng vấn",
    body:
      "Cảm ơn bạn đã dành thời gian tham gia phiên phỏng vấn. Sau khi xem xét, hiện tại hồ sơ của bạn chưa phù hợp với vị trí này. Chúng tôi hy vọng có cơ hội kết nối trong tương lai.",
  },
};

export function mapSessionToCandidate(session) {
  if (!session) return null;
  const candUser = session.candidate_user || {};
  const candidateEmail = candUser.email || session.candidate_email || "";
  const candidateName =
    candUser.name ||
    session.candidate_name ||
    candidateEmail ||
    `Ứng viên #${session.candidate_user_id || session.id}`;
  const evalData = session.evaluation || {};
  const evalDetails = evalData.evaluation || {};

  const strengths = evalDetails.strengths || [];
  const improvements = evalDetails.weaknesses || [];

  const qMap = {};
  (session.questions || []).forEach((q) => {
    qMap[q.id] = q.question_text;
  });

  const transcript = (session.answers || []).map((ans) => ({
    question: qMap[ans.question_id] || "Câu hỏi phỏng vấn",
    answer: ans.transcript || "Không có câu trả lời bằng văn bản.",
    score: Math.round(ans.duration_seconds || 0),
  }));

  let status = "reviewing";
  if (session.status === "completed") {
    const score = evalData.overall_score ?? 0;
    status = score >= 80 ? "passed" : "pending";
  } else if (session.status === "failed") {
    status = "rejected";
  }

  return {
    id: String(session.id),
    name: candidateName,
    email: candidateEmail,
    phone: candUser.phone || "Chưa cập nhật",
    avatar: (candidateName || candidateEmail || "U").charAt(0).toUpperCase(),
    jdTitle: session.job_posting?.title || "Chưa gắn vị trí",
    jdId: String(session.job_posting?.id || ""),
    appliedAt: session.created_at ? new Date(session.created_at).toLocaleDateString("vi-VN") : "—",
    status,
    cv: session.cv_document?.title || session.cv_document?.fileName || "CV_ung_vien.pdf",
    interviewScore: Math.round(evalData.overall_score || 0),
    matchScore: Math.round(session.analysis?.overall_score || evalData.jd_alignment_score || 0),
    communication: Math.round(evalData.communication_score || 0),
    recommendation: evalDetails.hiring_recommendation || "Cần xem xét thêm.",
    summary: evalDetails.overall_feedback || evalDetails.executive_summary || "Chưa có nhận xét tổng quát.",
    strengths: strengths.length ? strengths : ["Thái độ hợp tác tốt.", "Trả lời đầy đủ các câu hỏi."],
    improvements: improvements.length ? improvements : ["Cần bổ sung thêm ví dụ thực tế.", "Nên trình bày cô đọng hơn."],
    transcript,
  };
}

function getStatusLabel(status) {
  const labels = {
    reviewing: "Đang duyệt",
    passed: "Đạt yêu cầu",
    pending: "Cần xem thêm",
    rejected: "Từ chối",
  };
  return labels[status] || status;
}

function getStatusTone(status) {
  if (status === "passed") return "success";
  if (status === "rejected") return "danger";
  if (status === "pending") return "warning";
  return "primary";
}

function averageScore(rows, key) {
  if (!rows.length) return 0;
  return Math.round(rows.reduce((total, row) => total + Number(row[key] || 0), 0) / rows.length);
}

function CandidateIdentity({ candidate }) {
  return (
    <div className="flex min-w-[210px] items-center gap-3">
      <div className="candidate-avatar">{candidate.avatar}</div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-[var(--color-text)]">{candidate.name}</p>
        <p className="truncate text-xs text-[var(--color-text-muted)]">{candidate.email}</p>
      </div>
    </div>
  );
}

function InfoLine({ icon: Icon, label, value }) {
  return (
    <div className="info-line">
      <Icon size={16} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function getPreferredEmailTemplate(candidate) {
  if (candidate?.status === "rejected") return EMAIL_TEMPLATES.reject;
  if (candidate?.status === "passed") return EMAIL_TEMPLATES.pass;
  return EMAIL_TEMPLATES.nextRound;
}

function buildCandidateEmailBody(candidate, template) {
  return [
    `Xin chào ${candidate.name},`,
    "",
    template.body,
    "",
    `Nhận xét: ${candidate.summary}`,
  ].join("\n");
}

function buildGmailComposeUrl(candidate) {
  const template = getPreferredEmailTemplate(candidate);
  const url = new URL("https://mail.google.com/mail/");
  url.searchParams.set("view", "cm");
  url.searchParams.set("fs", "1");
  url.searchParams.set("to", candidate.email);
  url.searchParams.set("su", template.subject);
  url.searchParams.set("body", buildCandidateEmailBody(candidate, template));
  return url.toString();
}

function openCandidateEmail(candidate) {
  if (!candidate || typeof window === "undefined") return;
  if (!candidate.email) return;
  window.open(buildGmailComposeUrl(candidate), "_blank", "noopener,noreferrer");
}

export function CandidateReviewDetailScreen({ hrInterviewSessions = [] }) {
  const { candidateId } = useParams();
  const navigate = useNavigate();

  const candidate = useMemo(() => {
    const session = hrInterviewSessions.find((item) => String(item.id) === String(candidateId));
    return mapSessionToCandidate(session);
  }, [hrInterviewSessions, candidateId]);

  if (!candidate) {
    return (
      <div className="role-workspace hr space-y-6">
        <SectionCard title="Không tìm thấy ứng viên" />
      </div>
    );
  }

  const scorePct = Math.max(0, Math.min(100, Math.round(Number(candidate.interviewScore || 0))));
  const ringSize = 112;
  const ringStroke = 9;
  const ringRadius = (ringSize - ringStroke) / 2;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (scorePct / 100) * ringCirc;

  return (
    <div className="role-workspace hr space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" onClick={() => navigate("/dashboard?screen=insights")}>
          <ArrowLeft size={15} /> Danh sách ứng viên
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/phong-van/${candidate.id}/ket-qua`)}
          >
            <Eye size={15} /> Báo cáo chi tiết
          </Button>
          <Button variant="primary" size="sm" onClick={() => openCandidateEmail(candidate)} disabled={!candidate.email}>
            <Mail size={15} /> Gửi email liên hệ
          </Button>
        </div>
      </div>

      <header className="grid items-center gap-6 rounded-3xl border border-[var(--color-primary-border)] bg-gradient-to-br from-[var(--color-primary-soft)] via-[var(--color-surface)] to-[var(--color-surface)] p-6 shadow-sm lg:grid-cols-12">
        <div className="flex items-center gap-4 lg:col-span-7">
          <div className="relative shrink-0" style={{ width: ringSize, height: ringSize }}>
            <svg width={ringSize} height={ringSize} className="-rotate-90">
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={ringRadius}
                fill="none"
                stroke="var(--color-border)"
                strokeWidth={ringStroke}
              />
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={ringRadius}
                fill="none"
                stroke={scorePct >= 80 ? "var(--color-success)" : "var(--color-primary)"}
                strokeWidth={ringStroke}
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-[var(--color-text)]">{scorePct}</span>
              <span className="text-xs font-bold text-[var(--color-primary)]">/ 100</span>
            </div>
          </div>

          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={candidate.status} tone={getStatusTone(candidate.status)}>
                {getStatusLabel(candidate.status)}
              </StatusBadge>
              <Badge tone="primary">{candidate.jdTitle}</Badge>
            </div>
            <h1 className="truncate text-2xl font-bold tracking-tight text-[var(--color-text)]">
              {candidate.name}
            </h1>
            <div className="flex flex-wrap gap-2 text-xs font-semibold text-[var(--color-text-muted)]">
              {candidate.email ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1">
                  <Mail size={12} className="text-[var(--color-primary)]" /> {candidate.email}
                </span>
              ) : null}
              {candidate.phone ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1">
                  <Phone size={12} className="text-[var(--color-primary)]" /> {candidate.phone}
                </span>
              ) : null}
              {candidate.cv ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1">
                  <FileText size={12} className="text-[var(--color-primary)]" /> {candidate.cv}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 lg:col-span-5">
          <ProgressLine label="Điểm phỏng vấn" value={candidate.interviewScore} />
          <ProgressLine label="Độ khớp JD" value={candidate.matchScore} />
          <ProgressLine label="Kỹ năng giao tiếp" value={candidate.communication} />
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <SectionCard title="Đề xuất tuyển dụng">
            <div className="space-y-2 rounded-2xl border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] p-4">
              <strong className="block text-sm font-bold text-[var(--color-primary)]">
                {candidate.recommendation}
              </strong>
              <p className="text-sm leading-relaxed text-[var(--color-text)]">{candidate.summary}</p>
            </div>
          </SectionCard>

          <div className="rounded-3xl border border-emerald-500/25 bg-emerald-500/5 p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
              <CheckCircle2 size={17} className="text-[var(--color-success)]" /> Điểm mạnh
            </h3>
            <ul className="space-y-2 text-sm text-[var(--color-text)]">
              {candidate.strengths.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="font-bold text-[var(--color-success)]">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-amber-500/25 bg-amber-500/5 p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
              <XCircle size={17} className="text-[var(--color-warning)]" /> Cần lưu ý
            </h3>
            <ul className="space-y-2 text-sm text-[var(--color-text)]">
              {candidate.improvements.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="font-bold text-[var(--color-warning)]">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7">
          <SectionCard title="Nội dung trả lời phỏng vấn">
            {candidate.transcript.length > 0 ? (
              <div className="space-y-3.5">
                {candidate.transcript.map((item, index) => (
                  <article
                    key={`${candidate.id}-${index}`}
                    className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4"
                  >
                    <div className="mb-2 flex items-start gap-2.5">
                      <Badge tone="primary">Câu {index + 1}</Badge>
                      <strong className="text-sm font-bold text-[var(--color-text)]">{item.question}</strong>
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">{item.answer}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--color-text-muted)]">Chưa có bản ghi văn bản cho phiên này.</p>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

export function InsightsScreen({ hrInterviewSessions = [], jdRows = [] }) {
  const [query, setQuery] = useState("");
  const [selectedJd, setSelectedJd] = useState("all");
  const [selectedSessionIds, setSelectedSessionIds] = useState([]);
  const navigate = useNavigate();

  const toggleSelectSession = (id) => {
    setSelectedSessionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const REVIEW_JOBS_SOURCE = useMemo(
    () =>
      jdRows.map((job) => ({
        id: String(job.jobPostingId || job.id),
        title: job.title,
        department: job.company && job.company !== "N/A" ? job.company : "Doanh nghiệp",
        location: job.location || "",
      })),
    [jdRows],
  );

  const REVIEW_CANDIDATES_SOURCE = useMemo(
    () => hrInterviewSessions.map((session) => mapSessionToCandidate(session)).filter(Boolean),
    [hrInterviewSessions],
  );

  const filteredCandidates = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return REVIEW_CANDIDATES_SOURCE.filter((candidate) => {
      const matchesJd = selectedJd === "all" || candidate.jdId === selectedJd;
      const matchesKeyword =
        !keyword ||
        [candidate.name, candidate.email, candidate.phone, candidate.jdTitle, candidate.cv]
          .join(" ")
          .toLowerCase()
          .includes(keyword);
      return matchesJd && matchesKeyword;
    });
  }, [query, selectedJd, REVIEW_CANDIDATES_SOURCE]);

  const waitingCount = REVIEW_CANDIDATES_SOURCE.filter(
    (candidate) => candidate.status === "reviewing" || candidate.status === "pending",
  ).length;
  const passReadyCount = REVIEW_CANDIDATES_SOURCE.filter(
    (candidate) => candidate.interviewScore >= 80,
  ).length;

  return (
    <div className="role-workspace hr space-y-6">
      {/* 4 Sage-Green KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Tổng ứng viên", value: REVIEW_CANDIDATES_SOURCE.length, bar: "#476B55", icon: UserRound },
          { label: "Đang chờ duyệt", value: waitingCount, bar: "#789783", icon: CalendarDays },
          { label: "Đạt yêu cầu", value: passReadyCount, bar: "#5E806A", icon: CheckCircle2 },
          { label: "Điểm trung bình", value: `${averageScore(REVIEW_CANDIDATES_SOURCE, "interviewScore")}/100`, bar: "#3A5946", icon: BriefcaseBusiness },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <article
              key={stat.label}
              className="section-card relative flex min-h-[124px] flex-col justify-between overflow-hidden !p-5"
            >
              <span className="absolute inset-y-0 left-0 w-1" style={{ backgroundColor: stat.bar }} />
              <div className="flex items-center justify-between gap-3 pl-1">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                  {stat.label}
                </span>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <Icon size={18} />
                </span>
              </div>
              <strong className="mt-2 block pl-1 text-2xl font-extrabold tracking-tight text-[var(--color-text)] tabular-nums sm:text-3xl">
                {stat.value}
              </strong>
            </article>
          );
        })}
      </div>

      {/* Horizontal JD Filter Pill Ribbon + Search + Full-Width Evaluation Table */}
      <section className="section-card space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedJd("all")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                selectedJd === "all"
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              Tất cả vị trí
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${selectedJd === "all" ? "bg-white/20 text-white" : "bg-[var(--color-surface)] text-[var(--color-text)]"}`}>
                {REVIEW_CANDIDATES_SOURCE.length}
              </span>
            </button>
            {REVIEW_JOBS_SOURCE.map((job) => {
              const count = REVIEW_CANDIDATES_SOURCE.filter((candidate) => candidate.jdId === job.id).length;
              const active = selectedJd === job.id;
              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => setSelectedJd(job.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[var(--color-primary)] text-white shadow-xs"
                      : "bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  }`}
                >
                  {job.title}
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? "bg-white/20 text-white" : "bg-[var(--color-surface)] text-[var(--color-text)]"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <SearchBar
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm ứng viên, email, vị trí..."
            className="lg:max-w-xs"
          />
        </div>

        <DataTable
          columns={[
            { key: "select", label: "" },
            { key: "candidate", label: "Ứng viên" },
            { key: "jd", label: "Vị trí ứng tuyển" },
            { key: "score", label: "Điểm đánh giá" },
            { key: "status", label: "Trạng thái" },
            { key: "actions", label: "Thao tác", className: "text-right" },
          ]}
        >
          {filteredCandidates.length ? (
            filteredCandidates.map((candidate) => (
              <tr key={candidate.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedSessionIds.includes(Number(candidate.id))}
                    onChange={() => toggleSelectSession(Number(candidate.id))}
                    className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)] cursor-pointer"
                    aria-label="Chọn ứng viên so sánh"
                  />
                </td>
                <td>
                  <button
                    type="button"
                    className="w-full rounded-lg p-1 text-left transition hover:bg-[var(--color-surface-muted)] cursor-pointer"
                    onClick={() => navigate(`/dashboard/candidates/${candidate.id}`)}
                  >
                    <CandidateIdentity candidate={candidate} />
                  </button>
                </td>
                <td>
                  <div className="text-sm font-semibold text-[var(--color-text)]">{candidate.jdTitle}</div>
                  <div className="text-xs text-[var(--color-text-muted)]">{candidate.appliedAt}</div>
                </td>
                <td>
                  <div className="min-w-[160px] space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--color-text-muted)]">Phỏng vấn</span>
                      <strong className="font-bold text-[var(--color-primary)]">{candidate.interviewScore}/100</strong>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--color-primary)]"
                        style={{ width: `${Math.min(100, candidate.interviewScore)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[var(--color-text-muted)]">
                      <span>Khớp JD</span>
                      <span className="font-semibold text-[var(--color-text)]">{candidate.matchScore}%</span>
                    </div>
                  </div>
                </td>
                <td>
                  <StatusBadge status={candidate.status} tone={getStatusTone(candidate.status)}>
                    {getStatusLabel(candidate.status)}
                  </StatusBadge>
                </td>
                <td className="text-right">
                  <div className="inline-flex flex-wrap justify-end gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/dashboard/candidates/${candidate.id}`)}
                    >
                      <Eye size={14} /> Hồ sơ
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openCandidateEmail(candidate)}
                      disabled={!candidate.email}
                    >
                      <Mail size={14} /> Liên hệ
                    </Button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <DataTableState colSpan={6}>
              <EmptyState icon={UserRound} title="Không có ứng viên phù hợp" />
            </DataTableState>
          )}
        </DataTable>
      </section>

      {selectedSessionIds.length >= 2 && (
        <div className="floating-compare-bar">
          <span className="text-sm font-semibold">Đã chọn {selectedSessionIds.length} ứng viên</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setSelectedSessionIds([])}>
              Bỏ chọn
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(`/phong-van/so-sanh?sessionIds=${selectedSessionIds.join(",")}`)}
            >
              <GitCompare size={14} /> Đối chiếu ứng viên
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
