import React, { useCallback, useEffect, useState } from "react";
import { BellRing, Clock, Pause, Play, RefreshCw, ShieldAlert, X } from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, ConfirmDialog, FeedbackBanner, Skeleton, StatusBadge } from "../components/ui";
import { authedFetch } from "../api/authClient";

const WINDOWS = ["15m", "1h", "6h", "24h", "7d", "30d"];
const STORAGE_KEY = "interviewai_maintenance_notice";

function formatUptime(seconds) {
  if (!Number.isFinite(seconds)) return "—";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hrs}h ${mins}m ${secs}s`;
}

function toDatetimeLocalValue(dateObj) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
}

function formatScheduleLabel(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function syncMaintenanceLocal(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent("maintenance-notice-updated", { detail: state }));
  } catch {
    // ignore storage errors
  }
}

export default function AdminObservabilityPage() {
  const [windowKey, setWindowKey] = useState("1h");
  const [live, setLive] = useState(true);
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmMaint, setConfirmMaint] = useState(null);
  const [notifyModalOpen, setNotifyModalOpen] = useState(false);
  const [notifyForm, setNotifyForm] = useState({
    scheduled_start: "",
    scheduled_end: "",
    message: "Hệ thống sẽ tiến hành bảo trì nâng cấp dịch vụ. Vui lòng hoàn tất và lưu công việc trước thời gian bảo trì.",
    also_enable_block: false,
  });
  const [notifyError, setNotifyError] = useState("");
  const [isSendingNotice, setIsSendingNotice] = useState(false);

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
      const updated = await authedFetch("/v1_0/admin/ops/maintenance", {
        method: "POST",
        body: JSON.stringify({ enabled }),
      });
      if (updated) syncMaintenanceLocal(updated);
      setNotice(enabled ? "Đã bật chế độ bảo trì hệ thống (Admin vẫn truy cập được)." : "Đã tắt chế độ bảo trì.");
      loadOverview(true);
    } catch (err) {
      setError(err?.message || "Không thể thay đổi chế độ bảo trì.");
    }
  };

  const openNotifyModal = () => {
    const now = new Date();
    const defaultStart = new Date(now.getTime() + 15 * 60000);
    const defaultEnd = new Date(now.getTime() + 75 * 60000);
    const currentMaint = data?.maintenance || {};
    setNotifyForm({
      scheduled_start: currentMaint.scheduled_start
        ? toDatetimeLocalValue(new Date(currentMaint.scheduled_start))
        : toDatetimeLocalValue(defaultStart),
      scheduled_end: currentMaint.scheduled_end
        ? toDatetimeLocalValue(new Date(currentMaint.scheduled_end))
        : toDatetimeLocalValue(defaultEnd),
      message:
        currentMaint.message ||
        "Hệ thống sẽ tiến hành bảo trì nâng cấp dịch vụ. Vui lòng hoàn tất và lưu công việc trước thời gian bảo trì.",
      also_enable_block: Boolean(currentMaint.enabled),
    });
    setNotifyError("");
    setNotifyModalOpen(true);
  };

  const submitMaintenanceNotice = async (e) => {
    e.preventDefault();
    setNotifyError("");
    if (!notifyForm.scheduled_start || !notifyForm.scheduled_end) {
      setNotifyError("Vui lòng chọn đầy đủ thời gian dự kiến bắt đầu và hoàn thành.");
      return;
    }
    const startDate = new Date(notifyForm.scheduled_start);
    const endDate = new Date(notifyForm.scheduled_end);
    if (endDate.getTime() <= startDate.getTime()) {
      setNotifyError("Thời gian dự kiến hoàn thành phải sau thời gian bắt đầu.");
      return;
    }

    setIsSendingNotice(true);
    try {
      const updated = await authedFetch("/v1_0/admin/ops/maintenance", {
        method: "POST",
        body: JSON.stringify({
          enabled: notifyForm.also_enable_block,
          announcement_active: true,
          message: notifyForm.message.trim(),
          scheduled_start: startDate.toISOString(),
          scheduled_end: endDate.toISOString(),
        }),
      });
      if (updated) syncMaintenanceLocal(updated);
      setNotifyModalOpen(false);
      setNotice("Đã gửi thông báo lịch bảo trì tới toàn bộ người dùng và ghi vào Audit Log.");
      loadOverview(true);
    } catch (err) {
      setNotifyError(err?.message || "Không thể gửi thông báo bảo trì.");
    } finally {
      setIsSendingNotice(false);
    }
  };

  const clearMaintenanceNotice = async () => {
    setIsSendingNotice(true);
    try {
      const updated = await authedFetch("/v1_0/admin/ops/maintenance", {
        method: "POST",
        body: JSON.stringify({
          announcement_active: false,
          clear_schedule: true,
        }),
      });
      if (updated) syncMaintenanceLocal(updated);
      setNotifyModalOpen(false);
      setNotice("Đã gỡ bỏ thông báo lịch bảo trì đối với người dùng.");
      loadOverview(true);
    } catch (err) {
      setError(err?.message || "Không thể gỡ bỏ thông báo bảo trì.");
    } finally {
      setIsSendingNotice(false);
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
                    <StatusBadge tone={maint.enabled ? "warning" : maint.announcement_active ? "info" : "success"}>
                      {maint.enabled ? "Đang bảo trì" : maint.announcement_active ? "Đã hẹn lịch" : "Bình thường"}
                    </StatusBadge>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Khi bật bảo trì, các tuyến người dùng trả HTTP 503 trong khi khu vực `/admin` và `/health` vẫn hoạt động cho quản trị viên.
                  </p>

                  {maint.announcement_active && (
                    <div className="rounded-[10px] border border-[var(--semantic-warning-fg)]/20 bg-[var(--semantic-warning-bg)] p-3 text-xs text-[var(--semantic-warning-fg)] space-y-1">
                      <div className="flex items-center justify-between gap-2 font-semibold">
                        <span className="flex items-center gap-1.5">
                          <Clock size={13} /> Đang hiển thị thông báo cho người dùng
                        </span>
                        <button
                          type="button"
                          onClick={clearMaintenanceNotice}
                          disabled={isSendingNotice}
                          className="underline hover:opacity-80 cursor-pointer"
                        >
                          Gỡ thông báo
                        </button>
                      </div>
                      <p className="opacity-95">{maint.message}</p>
                      <div className="font-mono text-[11px] font-semibold">
                        Bắt đầu: {formatScheduleLabel(maint.scheduled_start)} → Xong: {formatScheduleLabel(maint.scheduled_end)}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="primary" size="sm" onClick={openNotifyModal}>
                      <BellRing size={14} /> Thông báo bảo trì
                    </Button>
                    <Button
                      variant={maint.enabled ? "outline" : "danger"}
                      size="sm"
                      onClick={() => setConfirmMaint(!maint.enabled)}
                    >
                      {maint.enabled ? "Tắt chế độ bảo trì" : "Bật chế độ bảo trì"}
                    </Button>
                  </div>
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

      {notifyModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="maint-notify-title"
        >
          <div className="w-full max-w-xl rounded-[16px] border border-[var(--border)] bg-[var(--surface)] shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
              <div className="flex items-center gap-2">
                <BellRing size={18} className="text-[var(--primary)]" />
                <h2 id="maint-notify-title" className="text-base font-bold text-[var(--text-primary)]">
                  Thông báo lịch bảo trì cho người dùng
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setNotifyModalOpen(false)}
                aria-label="Đóng cửa sổ thông báo bảo trì"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={submitMaintenanceNotice} className="space-y-4 p-6">
              {notifyError && (
                <FeedbackBanner tone="error" compact message={notifyError} onDismiss={() => setNotifyError("")} />
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Dự kiến thời gian bắt đầu *
                  </span>
                  <input
                    type="datetime-local"
                    required
                    value={notifyForm.scheduled_start}
                    onChange={(e) => setNotifyForm((prev) => ({ ...prev, scheduled_start: e.target.value }))}
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Dự kiến thời gian hoàn thành *
                  </span>
                  <input
                    type="datetime-local"
                    required
                    value={notifyForm.scheduled_end}
                    onChange={(e) => setNotifyForm((prev) => ({ ...prev, scheduled_end: e.target.value }))}
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Nội dung thông báo gửi tới người dùng
                </span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={notifyForm.message}
                  onChange={(e) => setNotifyForm((prev) => ({ ...prev, message: e.target.value }))}
                  placeholder="Nhập lý do bảo trì và lưu ý cho ứng viên, nhà tuyển dụng..."
                  className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                />
              </label>

              <label className="flex items-start gap-2.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyForm.also_enable_block}
                  onChange={(e) => setNotifyForm((prev) => ({ ...prev, also_enable_block: e.target.checked }))}
                  className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
                />
                <span className="text-xs text-[var(--text-secondary)]">
                  <strong className="block text-[var(--text-primary)]">
                    Đồng thời kích hoạt chế độ chặn truy cập (HTTP 503) ngay bây giờ
                  </strong>
                  Bỏ chọn nếu bạn chỉ muốn thông báo trước lịch bảo trì mà vẫn cho phép người dùng sử dụng hệ thống bình thường.
                </span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
                <div>
                  {maint.announcement_active && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSendingNotice}
                      onClick={clearMaintenanceNotice}
                    >
                      Gỡ thông báo hiện tại
                    </Button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setNotifyModalOpen(false)}
                  >
                    Hủy
                  </Button>
                  <Button type="submit" variant="primary" size="sm" disabled={isSendingNotice}>
                    <BellRing size={14} />
                    {isSendingNotice ? "Đang gửi..." : "Gửi thông báo bảo trì"}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
