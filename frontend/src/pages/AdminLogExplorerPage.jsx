import React, { useCallback, useEffect, useState } from "react";
import { Pause, Play, RefreshCw, X } from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, FeedbackBanner, SearchBar, StatusBadge } from "../components/ui";
import { authedFetch } from "../api/authClient";

export default function AdminLogExplorerPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [ipFilter, setIpFilter] = useState("");
  const [live, setLive] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);
  const [error, setError] = useState("");

  const loadLogs = useCallback(async () => {
    try {
      const params = new URLSearchParams({ page: "1", page_size: "60" });
      if (search.trim()) params.set("search", search.trim());
      if (level) params.set("level", level);
      if (ipFilter.trim()) params.set("ip", ipFilter.trim());
      const res = await authedFetch(`/v1_0/admin/ops/logs?${params.toString()}`);
      setLogs(res?.items || []);
      setTotal(res?.total || 0);
      setError("");
    } catch (err) {
      setError(err?.message || "Không thể tải nhật ký hệ thống.");
    }
  }, [search, level, ipFilter]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    if (!live) return undefined;
    const id = setInterval(loadLogs, 5000);
    return () => clearInterval(id);
  }, [live, loadLogs]);

  return (
    <MainLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <SearchBar
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm endpoint, request ID, status..."
              className="w-64"
            />
            <input
              type="text"
              value={ipFilter}
              onChange={(e) => setIpFilter(e.target.value)}
              placeholder="Lọc theo IP..."
              className="ds-input h-10 w-40 font-mono text-xs"
            />
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="ds-input h-10 text-xs"
            >
              <option value="">Tất cả Level</option>
              <option value="info">INFO</option>
              <option value="warn">WARN (4xx)</option>
              <option value="error">ERROR (5xx)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[var(--text-muted)]">{total} sự kiện</span>
            <Button variant="outline" size="sm" onClick={() => setLive((v) => !v)}>
              {live ? <Pause size={14} /> : <Play size={14} />}
              {live ? "Dừng Stream" : "Live Stream"}
            </Button>
            <Button variant="outline" size="sm" onClick={loadLogs}>
              <RefreshCw size={14} /> Tải lại
            </Button>
          </div>
        </div>

        {error && <FeedbackBanner tone="error" compact message={error} onDismiss={() => setError("")} />}

        <div className="grid gap-5 lg:grid-cols-12">
          <div
            className={`overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)] ${
              selectedLog ? "lg:col-span-8" : "lg:col-span-12"
            }`}
          >
            <table className="ds-table w-full text-left">
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Level</th>
                  <th>HTTP</th>
                  <th>Endpoint</th>
                  <th>IP</th>
                  <th>Latency</th>
                </tr>
              </thead>
              <tbody>
                {logs.length ? (
                  logs.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedLog(row)}
                      className={`cursor-pointer ${
                        selectedLog?.id === row.id ? "bg-[var(--primary-soft)]" : ""
                      }`}
                    >
                      <td className="font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">
                        {new Date(row.timestamp).toLocaleTimeString("vi-VN")}
                      </td>
                      <td>
                        <StatusBadge
                          tone={
                            row.level === "error"
                              ? "danger"
                              : row.level === "warn"
                                ? "warning"
                                : "info"
                          }
                        >
                          {String(row.level || "info").toUpperCase()}
                        </StatusBadge>
                      </td>
                      <td className="font-mono text-xs font-bold">{row.status_code}</td>
                      <td className="font-mono text-xs text-[var(--text-primary)]">
                        <span className="font-bold mr-1.5">{row.method}</span>
                        {row.endpoint}
                      </td>
                      <td className="font-mono text-xs text-[var(--text-secondary)]">{row.ip}</td>
                      <td className="font-mono text-xs tabular-nums">{row.latency_ms} ms</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-[var(--text-muted)]">
                      Không có bản ghi nhật ký khớp bộ lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {selectedLog && (
            <aside className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 lg:col-span-4 h-fit space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <h2 className="font-mono text-xs font-bold text-[var(--text-primary)]">
                  Request #{selectedLog.request_id}
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedLog(null)}
                  className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
              <pre className="overflow-x-auto rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
                {JSON.stringify(selectedLog, null, 2)}
              </pre>
            </aside>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
