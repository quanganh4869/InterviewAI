import React, { useCallback, useEffect, useState } from "react";
import { Copy, Download, Loader2, RefreshCw, Search, Trash2 } from "lucide-react";
import { Button, ConfirmDialog, FeedbackBanner, StatusBadge } from "../../../components/ui";
import { authedFetch } from "../../../api/authClient";

const LEVEL_OPTIONS = [
  { value: "", label: "Tất cả mức độ" },
  { value: "info", label: "Info (2xx/3xx)" },
  { value: "warn", label: "Warn (4xx)" },
  { value: "error", label: "Error (5xx)" },
];

const CATEGORY_OPTIONS = [
  { value: "", label: "Tất cả nhóm" },
  { value: "api", label: "API" },
  { value: "auth", label: "Xác thực (Auth)" },
  { value: "security", label: "Bảo mật" },
  { value: "system", label: "Hệ thống" },
];

function levelTone(level) {
  if (level === "error") return "danger";
  if (level === "warn") return "warning";
  return "info";
}

function formatTs(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("vi-VN");
}

export default function UserLogsManager({ userId, userEmail, onTotalChange }) {
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState({
    total_logs: 0,
    error_count: 0,
    warn_count: 0,
    unique_ips: [],
    last_activity: null,
  });
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [category, setCategory] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const loadLogs = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams();
      if (userEmail) qs.set("email", userEmail);
      if (search.trim()) qs.set("search", search.trim());
      if (level) qs.set("level", level);
      if (category) qs.set("category", category);
      qs.set("page_size", "100");
      const res = await authedFetch(`/v1_0/admin/ops/users/${userId}/logs?${qs.toString()}`);
      setLogs(res?.items || []);
      const nextSummary = res?.summary || {
        total_logs: res?.total || 0,
        error_count: 0,
        warn_count: 0,
        unique_ips: [],
        last_activity: null,
      };
      setSummary(nextSummary);
      onTotalChange?.(nextSummary.total_logs ?? (res?.total || 0));
    } catch (err) {
      setError(err?.message || "Không thể tải nhật ký hoạt động của người dùng.");
    } finally {
      setIsLoading(false);
    }
  }, [userId, userEmail, search, level, category, onTotalChange]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleDeleteSingleLog = async (logId) => {
    setIsBusy(true);
    setError("");
    try {
      const qs = userEmail ? `?email=${encodeURIComponent(userEmail)}` : "";
      await authedFetch(`/v1_0/admin/ops/users/${userId}/logs/${encodeURIComponent(logId)}${qs}`, {
        method: "DELETE",
      });
      setNotice(`Đã xóa bản ghi log ${logId} (đã ghi vào Audit Log).`);
      loadLogs();
    } catch (err) {
      setError(err?.message || "Không thể xóa bản ghi log.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleClearAllLogs = async () => {
    setConfirmClearAll(false);
    setIsBusy(true);
    setError("");
    try {
      const qs = new URLSearchParams();
      if (userEmail) qs.set("email", userEmail);
      qs.set("reason", "Quản trị viên dọn dẹp toàn bộ log của người dùng");
      const res = await authedFetch(`/v1_0/admin/ops/users/${userId}/logs?${qs.toString()}`, {
        method: "DELETE",
      });
      setNotice(`Đã xóa ${res?.deleted_count ?? 0} bản ghi log của người dùng này (đã ghi vào Audit Log).`);
      loadLogs();
    } catch (err) {
      setError(err?.message || "Không thể dọn dẹp log của người dùng.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleExportJson = () => {
    const payload = {
      exported_at: new Date().toISOString(),
      user_id: userId,
      user_email: userEmail,
      summary,
      logs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `user-${userId}-logs.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Đã xuất ${logs.length} bản ghi log ra tệp JSON.`);
  };

  const handleCopyRequestId = async (rid) => {
    try {
      await navigator.clipboard.writeText(rid);
      setNotice(`Đã sao chép Request ID: ${rid}`);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact Summary Strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
          <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Tổng số Log</p>
          <p className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)]">{summary.total_logs}</p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
          <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Lỗi / Cảnh báo</p>
          <p className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)]">
            {summary.error_count} <span className="text-xs font-normal text-[var(--text-muted)]">/ {summary.warn_count} warn</span>
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
          <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">IP ghi nhận</p>
          <p className="mt-1 truncate font-mono text-xs font-semibold text-[var(--text-primary)]" title={(summary.unique_ips || []).join(", ")}>
            {(summary.unique_ips || []).length > 0 ? summary.unique_ips.join(", ") : "Chưa có"}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
          <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Hoạt động gần nhất</p>
          <p className="mt-1 font-mono text-xs font-semibold text-[var(--text-primary)]">
            {formatTs(summary.last_activity)}
          </p>
        </div>
      </div>

      {error && <FeedbackBanner tone="error" compact message={error} onDismiss={() => setError("")} />}
      {notice && <FeedbackBanner tone="success" compact message={notice} onDismiss={() => setNotice("")} />}

      {/* Filter & Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm endpoint, IP, request ID..."
              className="w-56 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
          >
            {LEVEL_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadLogs} disabled={isLoading}>
            <RefreshCw size={13} /> Làm mới
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportJson} disabled={logs.length === 0}>
            <Download size={13} /> Xuất JSON
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setConfirmClearAll(true)}
            disabled={isBusy || summary.total_logs === 0}
          >
            <Trash2 size={13} /> Xóa toàn bộ log
          </Button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="max-h-80 overflow-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-xs text-[var(--text-muted)]">
            <Loader2 size={16} className="animate-spin text-[var(--primary)]" /> Đang tải nhật ký...
          </div>
        ) : logs.length === 0 ? (
          <p className="py-10 text-center text-xs text-[var(--text-muted)]">
            Chưa có bản ghi log nào khớp bộ lọc cho người dùng này.
          </p>
        ) : (
          <table className="ds-table w-full text-left">
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Mức độ</th>
                <th>Nhóm</th>
                <th>Endpoint</th>
                <th>HTTP</th>
                <th>IP</th>
                <th className="text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((row) => (
                <tr key={row.id || row.request_id}>
                  <td className="whitespace-nowrap font-mono text-[11px] text-[var(--text-muted)]">
                    {formatTs(row.timestamp)}
                  </td>
                  <td>
                    <StatusBadge tone={levelTone(row.level)}>
                      {(row.level || "info").toUpperCase()}
                    </StatusBadge>
                  </td>
                  <td className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                    {row.category || "api"}
                  </td>
                  <td className="max-w-[230px] truncate font-mono text-xs font-semibold text-[var(--text-primary)]" title={`${row.method} ${row.endpoint}`}>
                    <span className="mr-1.5 text-[var(--primary)]">{row.method}</span>
                    {row.endpoint}
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs tabular-nums">
                    {row.status_code} <span className="text-[11px] text-[var(--text-muted)]">({row.latency_ms}ms)</span>
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs text-[var(--text-secondary)]">
                    {row.ip}
                  </td>
                  <td className="whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopyRequestId(row.request_id)}
                        title={`Sao chép Request ID (${row.request_id})`}
                        className="rounded-md p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <Copy size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteSingleLog(row.id || row.request_id)}
                        title="Xóa bản ghi log này"
                        className="rounded-md p-1.5 text-[var(--semantic-error-fg)] transition hover:bg-[var(--semantic-error-bg)] cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDialog
        open={confirmClearAll}
        tone="danger"
        title="Xóa toàn bộ log của người dùng này?"
        message={`Hành động này sẽ xóa ${summary.total_logs} bản ghi log hoạt động của tài khoản ${userEmail || `#${userId}`}. Thao tác xóa sẽ được lưu bất biến trong Audit Log.`}
        confirmLabel="Xác nhận xóa toàn bộ"
        onCancel={() => setConfirmClearAll(false)}
        onConfirm={handleClearAllLogs}
      />
    </div>
  );
}
