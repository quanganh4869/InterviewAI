import React, { useCallback, useEffect, useState } from "react";
import { Pause, Play, RefreshCw, ShieldAlert } from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, ConfirmDialog, FeedbackBanner, Skeleton, StatusBadge } from "../components/ui";
import { authedFetch } from "../api/authClient";

const WINDOWS = ["15m", "1h", "6h", "24h", "7d", "30d"];

function formatUptime(seconds) {
  if (!Number.isFinite(seconds)) return "—";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hrs}h ${mins}m ${secs}s`;
}

export default function AdminObservabilityPage() {
  const [windowKey, setWindowKey] = useState("1h");
  const [live, setLive] = useState(true);
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmMaint, setConfirmMaint] = useState(null);

  const loadOverview = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await authedFetch(`/v1_0/admin/ops/overview?window=${windowKey}`);
      setData(res);
      setError("");
    } catch (err) {
      setError(err?.message || "Không thể kết nối dịch vụ giám sát hệ thống.");
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [windowKey]);

  useEffect(() => {
    loadOverview(false);
  }, [loadOverview]);

  useEffect(() => {
    if (!live) return undefined;
    const timer = setInterval(() => loadOverview(true), 8000);
    return () => clearInterval(timer);
  }, [live, loadOverview]);

  const applyMaintenance = async (enabled) => {
    setConfirmMaint(null);
    try {
      await authedFetch("/v1_0/admin/ops/maintenance", {
        method: "POST",
        body: JSON.stringify({ enabled }),
      });
      setNotice(enabled ? "Đã bật chế độ bảo trì hệ thống (Admin vẫn truy cập được)." : "Đã tắt chế độ bảo trì.");
      loadOverview(true);
    } catch (err) {
      setError(err?.message || "Không thể thay đổi chế độ bảo trì.");
    }
  };

  const toggleFlag = async (key, current) => {
    try {
      await authedFetch("/v1_0/admin/ops/feature-flags", {
        method: "POST",
        body: JSON.stringify({ key, enabled: !current }),
      });
      setNotice(`Đã cập nhật Feature Flag "${key}" = ${!current}.`);
      loadOverview(true);
    } catch (err) {
      setError(err?.message || "Không thể cập nhật Feature Flag.");
    }
  };

  const api = data?.api_metrics || {};
  const rt = data?.runtime || {};
  const maint = data?.maintenance || {};
  const flags = data?.feature_flags || {};

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {WINDOWS.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWindowKey(w)}
                className={`rounded-[8px] border px-3 py-1.5 font-mono text-xs font-semibold transition cursor-pointer ${
                  windowKey === w
                    ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                }`}
              >
                {w}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {data?.updated_at && (
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Cập nhật: {new Date(data.updated_at).toLocaleTimeString("vi-VN")}
              </span>
            )}
            <Button variant="outline" size="sm" onClick={() => setLive((v) => !v)}>
              {live ? <Pause size={14} /> : <Play size={14} />}
              {live ? "Tạm dừng Live" : "Bật Live"}
            </Button>
            <Button variant="outline" size="sm" onClick={() => loadOverview(false)}>
              <RefreshCw size={14} /> Làm mới
            </Button>
          </div>
        </div>

        {error && <FeedbackBanner tone="error" compact message={error} onDismiss={() => setError("")} />}
        {notice && <FeedbackBanner tone="success" compact message={notice} onDismiss={() => setNotice("")} />}

        {isLoading && !data ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5">
                <Skeleton className="h-3 w-24 rounded" />
                <Skeleton className="mt-3 h-7 w-16 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Unified API & Runtime Metric Strip */}
            <section className="ds-metric-strip" aria-label="Chỉ số API và dịch vụ">
              <div className="ds-metric-cell">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  Tổng Request ({windowKey})
                </span>
                <strong className="font-mono text-2xl font-bold text-[var(--text-primary)]">
                  {api.total_requests ?? 0}
                </strong>
                <span className="text-xs text-[var(--text-secondary)]">
                  Thành công: {api.success_rate ?? 100}% · Lỗi: {api.error_rate ?? 0}%
                </span>
              </div>

              <div className="ds-metric-cell">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  Độ trễ API (P50 / P95 / P99)
                </span>
                <strong className="font-mono text-2xl font-bold text-[var(--text-primary)]">
                  {api.p95_latency_ms ?? 0} ms
                </strong>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  P50: {api.p50_latency_ms ?? 0}ms · P99: {api.p99_latency_ms ?? 0}ms
                </span>
              </div>

              <div className="ds-metric-cell">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  Tiến trình Backend (Uptime)
                </span>
                <strong className="font-mono text-2xl font-bold text-[var(--text-primary)]">
                  {formatUptime(data?.uptime_seconds)}
                </strong>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  Python {rt.python_version || "—"} · {rt.cpu_cores || "—"} cores
                </span>
              </div>

              <div className="ds-metric-cell">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  Tài nguyên Host ({rt.metrics_source || "n/a"})
                </span>
                <strong className="font-mono text-2xl font-bold text-[var(--text-primary)]">
                  {rt.cpu_percent != null ? `${rt.cpu_percent}% CPU` : "Chưa cấp quyền"}
                </strong>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  {rt.ram_percent != null
                    ? `RAM: ${rt.ram_percent}% · RSS: ${rt.memory_rss_mb} MB`
                    : "Cài psutil trên host để thu thập CPU/RAM"}
                </span>
              </div>
            </section>

            {/* Asymmetric Operations Grid */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Top Endpoints Table */}
              <section className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)] lg:col-span-8">
                <header className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    Endpoint hoạt động nhiều nhất ({windowKey})
                  </h2>
                  <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
                    {Object.entries(api.status_distribution || {}).map(([code, count]) => (
                      <span key={code} className="rounded bg-[var(--surface-secondary)] px-2 py-0.5">
                        {code}: {count}
                      </span>
                    ))}
                  </div>
                </header>
                <table className="ds-table w-full text-left">
                  <thead>
                    <tr>
                      <th>Endpoint</th>
                      <th>Requests</th>
                      <th>Lỗi (4xx/5xx)</th>
                      <th>Avg Latency</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(api.top_endpoints || []).length ? (
                      api.top_endpoints.map((ep) => (
                        <tr key={ep.endpoint}>
                          <td className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                            {ep.endpoint}
                          </td>
                          <td className="font-mono text-xs tabular-nums">{ep.count}</td>
                          <td className="font-mono text-xs tabular-nums">
                            {ep.errors > 0 ? (
                              <StatusBadge tone="danger">{ep.errors}</StatusBadge>
                            ) : (
                              "0"
                            )}
                          </td>
                          <td className="font-mono text-xs tabular-nums">{ep.avg_latency_ms} ms</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-xs text-[var(--text-muted)]">
                          Chưa có lưu lượng request trong khung thời gian {windowKey}.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </section>

              {/* Maintenance Mode & Feature Flags Control */}
              <aside className="space-y-5 lg:col-span-4">
                <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                      <ShieldAlert size={16} className="text-[var(--primary)]" /> Chế độ bảo trì
                    </h2>
                    <StatusBadge tone={maint.enabled ? "warning" : "success"}>
                      {maint.enabled ? "Đang bảo trì" : "Bình thường"}
                    </StatusBadge>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Khi bật bảo trì, các tuyến người dùng trả HTTP 503 trong khi khu vực `/admin` và `/health` vẫn hoạt động cho quản trị viên.
                  </p>
                  <Button
                    variant={maint.enabled ? "primary" : "danger"}
                    size="sm"
                    onClick={() => setConfirmMaint(!maint.enabled)}
                  >
                    {maint.enabled ? "Tắt chế độ bảo trì" : "Bật chế độ bảo trì"}
                  </Button>
                </section>

                <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">Feature Flags</h2>
                  <div className="ds-list-divider">
                    {Object.entries(flags).map(([key, enabled]) => (
                      <div key={key} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                          {key}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleFlag(key, enabled)}
                          className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                            enabled
                              ? "bg-[var(--semantic-success-bg)] text-[var(--semantic-success-fg)]"
                              : "bg-[var(--semantic-neutral-bg)] text-[var(--semantic-neutral-fg)]"
                          }`}
                        >
                          {enabled ? "Bật" : "Tắt"}
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </aside>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmMaint !== null}
        tone={confirmMaint ? "danger" : "warning"}
        title={confirmMaint ? "Bật chế độ bảo trì hệ thống?" : "Tắt chế độ bảo trì?"}
        message={
          confirmMaint
            ? "Người dùng Candidate và HR sẽ tạm thời nhận thông báo bảo trì (HTTP 503). Hành động này sẽ được ghi vào Audit Log."
            : "Hệ thống sẽ mở lại truy cập cho toàn bộ người dùng."
        }
        confirmLabel={confirmMaint ? "Xác nhận bật bảo trì" : "Mở lại hệ thống"}
        onCancel={() => setConfirmMaint(null)}
        onConfirm={() => applyMaintenance(Boolean(confirmMaint))}
      />
    </MainLayout>
  );
}
