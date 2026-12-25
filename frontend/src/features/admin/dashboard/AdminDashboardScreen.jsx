import React, { useEffect, useState } from "react";
import {
  Users,
  FileText,
  Briefcase,
  Video,
  ShieldAlert,
  RefreshCw,
  ArrowRight,
  X,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { authedFetch } from "../../../api/authClient";
import {
  Button,
  FeedbackBanner,
  RoleBadge,
  Skeleton,
  StateNoticeCard,
  StatusBadge,
} from "../../../components/ui";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatSize(sizeBytes) {
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) return "—";
  if (sizeBytes < 1024) return `${sizeBytes} B`;
  if (sizeBytes < 1024 * 1024) return `${(sizeBytes / 1024).toFixed(1)} KB`;
  return `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB`;
}

function buildSmoothPath(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

const ROLE_COLORS = {
  USER: "#747CC5",
  HR: "#789783",
  ADMIN: "#42658F",
};

const PLAN_COLORS = {
  FREE: "#9CA7B8",
  PRO: "#7195C2",
  ULTRA: "#42658F",
};

function SegmentedBreakdown({ title, dist, colorMap, labels }) {
  const entries = Object.entries(dist).map(([key, val]) => {
    const upper = key.toUpperCase();
    return {
      key: upper,
      label: labels[upper] || key,
      value: Number(val || 0),
      color: colorMap[upper] || "#94a3b8",
    };
  });
  const total = entries.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[var(--color-text)]">{title}</h3>
        <span className="text-xs font-bold text-[var(--color-text-muted)] tabular-nums">
          Tổng: {total}
        </span>
      </div>

      {total > 0 ? (
        <>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)] gap-0.5">
            {entries
              .filter((e) => e.value > 0)
              .map((item) => (
                <div
                  key={item.key}
                  style={{
                    width: `${Math.max(6, (item.value / total) * 100)}%`,
                    backgroundColor: item.color,
                  }}
                  title={`${item.label}: ${item.value}`}
                />
              ))}
          </div>

          <div className="ds-list-divider">
            {entries.map((item) => {
              const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-[var(--text-secondary)]">
                      {item.label}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-3 shrink-0 tabular-nums">
                    <strong className="font-bold text-[var(--text-primary)]">{item.value}</strong>
                    <span className="w-9 text-right text-xs text-[var(--text-muted)]">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="py-4 text-center text-xs text-[var(--color-text-muted)]">Chưa có dữ liệu</div>
      )}
    </div>
  );
}

export default function AdminDashboardScreen() {
  const [stats, setStats] = useState(null);
  const [recentInterviews, setRecentInterviews] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [activeTableTab, setActiveTableTab] = useState("interviews");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [isLoadingUserDetails, setIsLoadingUserDetails] = useState(false);
  const [userDetailError, setUserDetailError] = useState("");

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError("");

    try {
      const [statsData, interviewsData, usersData] = await Promise.allSettled([
        authedFetch("/v1_0/admin/statistics"),
        authedFetch("/v1_0/admin/interviews?page=1&page_size=6"),
        authedFetch("/v1_0/admin/users?page=1&page_size=6"),
      ]);

      if (statsData.status === "fulfilled" && statsData.value) {
        setStats(statsData.value);
      } else if (statsData.status === "rejected") {
        throw new Error(statsData.reason?.message || "Không thể tải số liệu thống kê.");
      }

      if (interviewsData.status === "fulfilled" && interviewsData.value) {
        setRecentInterviews(interviewsData.value.items || []);
      }

      if (usersData.status === "fulfilled" && usersData.value) {
        setRecentUsers(usersData.value.items || []);
      }
    } catch (err) {
      console.error("Failed to load admin dashboard data:", err);
      setError(err.message || "Không thể tải dữ liệu quản trị hệ thống.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const openUserDetail = async (userId) => {
    setSelectedUserId(userId);
    setUserDetails(null);
    setUserDetailError("");
    setIsLoadingUserDetails(true);

    try {
      const res = await authedFetch(`/v1_0/admin/users/${userId}/details`);
      setUserDetails(res);
    } catch (err) {
      setUserDetailError(err.message || "Không thể tải chi tiết người dùng.");
    } finally {
      setIsLoadingUserDetails(false);
    }
  };

  const closeUserDetail = () => {
    setSelectedUserId(null);
    setUserDetails(null);
    setUserDetailError("");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="section-card">
              <Skeleton className="h-3.5 w-24 rounded" />
              <Skeleton className="mt-3 h-7 w-16 rounded" />
            </div>
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="section-card lg:col-span-2">
            <Skeleton className="mb-4 h-4 w-40 rounded" />
            <Skeleton className="h-48 w-full rounded" />
          </div>
          <div className="section-card">
            <Skeleton className="mb-4 h-4 w-32 rounded" />
            <Skeleton className="h-48 w-full rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <StateNoticeCard
        tone="error"
        title="Không thể tải dữ liệu quản trị"
        message={error}
        onRetry={loadDashboardData}
      />
    );
  }

  const {
    total_users = 0,
    total_cvs = 0,
    total_jds = 0,
    total_interviews = 0,
    role_distribution = {},
    plan_distribution = {},
    daily_interviews = [],
  } = stats || {};

  const kpiCards = [
    {
      label: "Tổng người dùng",
      value: total_users,
      to: "/admin/users",
      icon: Users,
      accent: "#42658F",
      soft: "#E5EDF7",
    },
    {
      label: "Hồ sơ CV lưu trữ",
      value: total_cvs,
      to: "/admin/documents",
      icon: FileText,
      accent: "#5A80AE",
      soft: "#E5EDF7",
    },
    {
      label: "Mô tả công việc (JD)",
      value: total_jds,
      to: "/admin/documents",
      icon: Briefcase,
      accent: "#7195C2",
      soft: "#E5EDF7",
    },
    {
      label: "Phiên phỏng vấn",
      value: total_interviews,
      to: "/admin/interviews",
      icon: Video,
      accent: "#355479",
      soft: "#E5EDF7",
    },
  ];

  const width = 560;
  const height = 190;
  const paddingX = 32;
  const paddingY = 22;
  const chartWidth = width - 2 * paddingX;
  const chartHeight = height - 2 * paddingY;

  const maxInterviews = Math.max(...daily_interviews.map((d) => d.count), 5);
  const weekTotal = daily_interviews.reduce((sum, d) => sum + Number(d.count || 0), 0);

  const points = daily_interviews.map((d, index) => {
    const x = paddingX + (index / (daily_interviews.length - 1 || 1)) * chartWidth;
    const y = height - paddingY - (d.count / maxInterviews) * chartHeight;
    return { x, y, date: d.date, count: d.count };
  });

  const smoothLine = buildSmoothPath(points);
  const areaPath =
    points.length > 0
      ? `${smoothLine} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
      : "";

  const drawerProfile = userDetails?.user || userDetails;

  return (
    <div className="role-workspace admin space-y-7">
      {/* Enterprise Control Center Header — Clean, no decorative banners */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            Tổng quan hệ thống
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Giám sát tài khoản, kho hồ sơ, phiên phỏng vấn và phân bổ gói dịch vụ.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadDashboardData}>
          <RefreshCw size={14} /> Làm mới số liệu
        </Button>
      </header>

      {/* Unified System Metric Strip */}
      <section className="ds-metric-strip" aria-label="Chỉ số hệ thống">
        {kpiCards.map((card) => (
          <Link key={card.label} to={card.to} className="ds-metric-cell group">
            <span className="text-xs font-semibold text-[var(--text-muted)]">{card.label}</span>
            <div className="flex items-baseline justify-between gap-2">
              <strong className="text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                {card.value}
              </strong>
              <ArrowRight
                size={15}
                className="text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--primary)]"
              />
            </div>
          </Link>
        ))}
      </section>

      {/* Analytics Bento: Smooth Curve Chart + Segmented Role/Plan Breakdown */}
      <div className="grid items-stretch gap-5 lg:grid-cols-12">
        <section className="section-card flex h-full flex-col justify-between lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
            <h2 className="text-base font-bold text-[var(--color-text)]">
              Lượt phỏng vấn 7 ngày qua
            </h2>
            <span className="rounded-full bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
              {weekTotal} phiên tuần này
            </span>
          </div>

          <div className="relative mt-5 flex flex-1 flex-col justify-center min-h-[220px]">
            <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full select-none overflow-visible">
              <defs>
                <linearGradient id="adminVioletGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = paddingY + ratio * chartHeight;
                const label = Math.round(maxInterviews * (1 - ratio));
                return (
                  <g key={idx} className="opacity-60">
                    <line
                      x1={paddingX}
                      y1={y}
                      x2={width - paddingX}
                      y2={y}
                      stroke="var(--color-border)"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    <text
                      x={paddingX - 8}
                      y={y + 3}
                      textAnchor="end"
                      fontSize="9.5"
                      fill="var(--color-text-muted)"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#adminVioletGrad)" />}

              {smoothLine && (
                <path
                  d={smoothLine}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              )}

              {points.map((p, idx) => {
                const isHovered = hoveredPoint === idx;
                return (
                  <g key={idx}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="12"
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPoint(idx)}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHovered ? "5" : "3.5"}
                      fill="var(--color-primary)"
                      stroke="var(--color-surface)"
                      strokeWidth="2"
                    />
                    <text
                      x={p.x}
                      y={height - 4}
                      textAnchor="middle"
                      fontSize="9.5"
                      fill="var(--color-text-muted)"
                    >
                      {p.date.slice(5)}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hoveredPoint !== null && points[hoveredPoint] && (
              <div
                className="pointer-events-none absolute z-10 rounded-xl border border-[var(--color-primary-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold shadow-md"
                style={{
                  left: `${(points[hoveredPoint].x / width) * 100}%`,
                  top: `${(points[hoveredPoint].y / height) * 100 - 14}%`,
                  transform: "translateX(-50%) translateY(-100%)",
                }}
              >
                <span className="mr-1.5 text-[var(--color-text-muted)]">
                  {points[hoveredPoint].date}:
                </span>
                <span className="font-extrabold text-[var(--color-primary)]">
                  {points[hoveredPoint].count} phiên
                </span>
              </div>
            )}
          </div>
        </section>

        <section className="section-card flex h-full flex-col justify-between gap-6 lg:col-span-5">
          <SegmentedBreakdown
            title="Cơ cấu vai trò hệ thống"
            dist={role_distribution}
            colorMap={ROLE_COLORS}
            labels={{
              USER: "Ứng viên",
              HR: "Tuyển dụng",
              ADMIN: "Quản trị",
            }}
          />

          <div className="border-t border-[var(--color-border)] pt-5">
            <SegmentedBreakdown
              title="Phân bổ gói dịch vụ"
              dist={plan_distribution}
              colorMap={PLAN_COLORS}
              labels={{
                FREE: "Miễn phí",
                PRO: "Pro",
                ULTRA: "Ultra",
              }}
            />
          </div>

          <div className="flex justify-end border-t border-[var(--color-border)] pt-4">
            <Link
              to="/admin/plans"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)] hover:underline"
            >
              <Sparkles size={14} /> Cấu hình hạn mức & gói dịch vụ <ArrowRight size={13} />
            </Link>
          </div>
        </section>
      </div>

      {/* Full-Width Segmented Operational Table */}
      <section className="overflow-hidden rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] px-6 py-4">
          <div className="inline-flex rounded-xl bg-[var(--color-surface-muted)] p-1 border border-[var(--color-border)]">
            <button
              type="button"
              onClick={() => setActiveTableTab("interviews")}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                activeTableTab === "interviews"
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              Phiên phỏng vấn mới ({recentInterviews.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTableTab("users")}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                activeTableTab === "users"
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              Tài khoản mới ({recentUsers.length})
            </button>
          </div>

          <Link
            to={activeTableTab === "interviews" ? "/admin/interviews" : "/admin/users"}
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] hover:underline"
          >
            Xem toàn bộ <ArrowRight size={14} />
          </Link>
        </div>

        {activeTableTab === "interviews" ? (
          <div className="ds-table-scroll">
            <table className="ds-table">
              <thead>
                <tr>
                  <th>Mã phiên</th>
                  <th>Ứng viên</th>
                  <th>Vị trí</th>
                  <th>Hình thức</th>
                  <th>Trạng thái</th>
                  <th>Điểm số</th>
                  <th className="text-right">Ngày tạo</th>
                </tr>
              </thead>
              <tbody>
                {recentInterviews.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs text-[var(--color-text-muted)]">
                      Chưa có lượt phỏng vấn nào
                    </td>
                  </tr>
                ) : (
                  recentInterviews.map((session) => (
                    <tr key={session.id}>
                      <td className="font-mono text-xs font-bold text-[var(--color-primary)]">
                        #{session.id}
                      </td>
                      <td>
                        <p className="font-semibold text-[var(--color-text)]">
                          {session.candidate_name || "Ứng viên"}
                        </p>
                        <p className="text-xs text-[var(--color-text-muted)]">
                          {session.candidate_email}
                        </p>
                      </td>
                      <td className="font-medium text-[var(--color-text)]">
                        {session.job_posting_title ||
                          (session.session_type === "practice" ? "Luyện tập" : "Chưa gắn JD")}
                      </td>
                      <td>
                        <span className="pill pill-default">
                          {session.session_type === "practice" ? "Luyện tập" : "Chính thức"}
                        </span>
                      </td>
                      <td>
                        <StatusBadge
                          status={session.status}
                          tone={
                            session.status === "completed"
                              ? "success"
                              : session.status === "in_progress"
                                ? "primary"
                                : "neutral"
                          }
                        >
                          {session.status === "completed"
                            ? "Hoàn thành"
                            : session.status === "in_progress"
                              ? "Đang diễn ra"
                              : session.status === "created"
                                ? "Đã tạo"
                                : session.status}
                        </StatusBadge>
                      </td>
                      <td className="font-bold text-[var(--color-text)]">
                        {session.overall_score != null
                          ? `${Math.round(Number(session.overall_score))}/100`
                          : "—"}
                      </td>
                      <td className="text-right text-xs text-[var(--color-text-muted)]">
                        {formatDate(session.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="ds-table-scroll">
            <table className="ds-table">
              <thead>
                <tr>
                  <th>Người dùng</th>
                  <th>Email</th>
                  <th>Vai trò</th>
                  <th>Gói</th>
                  <th>Ngày tham gia</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-[var(--color-text-muted)]">
                      Chưa có người dùng nào
                    </td>
                  </tr>
                ) : (
                  recentUsers.map((account) => (
                    <tr key={account.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary)]">
                            {(account.name || account.email || "U").charAt(0).toUpperCase()}
                          </span>
                          <span className="font-semibold text-[var(--color-text)]">
                            {account.name || "Chưa cập nhật"}
                          </span>
                        </div>
                      </td>
                      <td className="text-[var(--color-text-muted)]">{account.email}</td>
                      <td>
                        <RoleBadge role={account.role} />
                      </td>
                      <td>
                        <span className="pill pill-default">
                          {String(account.plan?.name || account.plan_name || "FREE").toUpperCase()}
                        </span>
                      </td>
                      <td className="text-xs text-[var(--color-text-muted)]">
                        {formatDate(account.created_at)}
                      </td>
                      <td className="text-right">
                        <Button variant="outline" size="sm" onClick={() => openUserDetail(account.id)}>
                          Xem hồ sơ
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* User Detail Slide-Over */}
      {selectedUserId && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[2px]"
          onClick={closeUserDetail}
        >
          <div
            className="relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
              <h3 className="text-base font-bold text-[var(--color-text)]">
                Tài khoản #{selectedUserId}
              </h3>
              <button
                type="button"
                onClick={closeUserDetail}
                className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-5 py-4">
              {isLoadingUserDetails ? (
                <div className="flex flex-col items-center justify-center gap-2 py-16 text-[var(--color-text-muted)]">
                  <Loader2 className="h-6 w-6 animate-spin text-[var(--color-primary)]" />
                  <span className="text-xs">Đang tải thông tin...</span>
                </div>
              ) : userDetailError ? (
                <FeedbackBanner
                  tone="error"
                  compact
                  title="Không thể tải chi tiết người dùng"
                  message={userDetailError}
                />
              ) : userDetails ? (
                <>
                  <div className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[var(--color-text)]">
                        {drawerProfile?.name || "Chưa cập nhật"}
                      </span>
                      <RoleBadge role={drawerProfile?.role} />
                    </div>
                    <p className="text-[var(--color-text-muted)]">{drawerProfile?.email}</p>
                    <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-2 text-[var(--color-text-muted)]">
                      <span>
                        Gói:{" "}
                        <strong className="uppercase text-[var(--color-text)]">
                          {drawerProfile?.plan?.name || drawerProfile?.plan_name || "FREE"}
                        </strong>
                      </span>
                      <span>{formatDate(drawerProfile?.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 text-xs">
                    <span className="font-semibold text-[var(--color-text-muted)]">Lượt luyện tập hôm nay</span>
                    <span className="font-mono font-bold text-[var(--color-primary)]">
                      {userDetails.practice_slots_used_today ?? 0} / {userDetails.practice_slots_total ?? "∞"}
                    </span>
                  </div>

                  <div>
                    <h4 className="mb-2 text-xs font-bold text-[var(--color-text)]">
                      Tài liệu đã tải ({userDetails.documents?.length || 0})
                    </h4>
                    {!userDetails.documents || userDetails.documents.length === 0 ? (
                      <p className="text-xs text-[var(--color-text-muted)]">Chưa tải tài liệu</p>
                    ) : (
                      <div className="space-y-2">
                        {userDetails.documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-2.5 text-xs"
                          >
                            <div className="min-w-0 pr-2">
                              <p className="truncate font-semibold text-[var(--color-text)]">{doc.file_name}</p>
                              <p className="text-[11px] text-[var(--color-text-muted)]">
                                {String(doc.document_type || "").toUpperCase()} · {formatSize(doc.size_bytes)}
                              </p>
                            </div>
                            <span className="whitespace-nowrap text-[11px] text-[var(--color-text-muted)]">
                              {formatDate(doc.created_at)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="mb-2 text-xs font-bold text-[var(--color-text)]">
                      Lịch sử phỏng vấn ({userDetails.interviews?.length || 0})
                    </h4>
                    {!userDetails.interviews || userDetails.interviews.length === 0 ? (
                      <p className="text-xs text-[var(--color-text-muted)]">Chưa có phiên phỏng vấn</p>
                    ) : (
                      <div className="space-y-2">
                        {userDetails.interviews.map((ivw) => (
                          <div
                            key={ivw.id}
                            className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-2.5 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-[var(--color-text)]">
                                #{ivw.id} · {ivw.session_type === "practice" ? "Luyện tập" : "Chính thức"}
                              </p>
                              <p className="text-[11px] text-[var(--color-text-muted)]">
                                Điểm: {ivw.overall_score != null ? `${Math.round(Number(ivw.overall_score))}%` : "—"}
                              </p>
                            </div>
                            <StatusBadge status={ivw.status}>{ivw.status}</StatusBadge>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
