import React, { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, FeedbackBanner, StatusBadge } from "../components/ui";
import { authedFetch } from "../api/authClient";

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");

  const loadAudit = async () => {
    try {
      const res = await authedFetch("/v1_0/admin/ops/audit-logs?page=1&page_size=50");
      setLogs(res?.items || []);
      setTotal(res?.total || 0);
      setError("");
    } catch (err) {
      setError(err?.message || "Không thể tải nhật ký quản trị.");
    }
  };

  useEffect(() => {
    loadAudit();
  }, []);

  return (
    <MainLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Ghi nhận bất biến (append-only) mọi thao tác quản trị hệ thống: chặn IP, bật bảo trì, thay đổi Feature Flag.
          </p>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[var(--text-muted)]">{total} bản ghi</span>
            <Button variant="outline" size="sm" onClick={loadAudit}>
              <RefreshCw size={14} /> Làm mới
            </Button>
          </div>
        </div>

        {error && <FeedbackBanner tone="error" compact message={error} onDismiss={() => setError("")} />}

        <div className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)]">
          <table className="ds-table w-full text-left">
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Người thực hiện</th>
                <th>Hành động</th>
                <th>Đối tượng</th>
                <th>Lý do</th>
                <th>Kết quả</th>
              </tr>
            </thead>
            <tbody>
              {logs.length ? (
                logs.map((row) => (
                  <tr key={row.id}>
                    <td className="font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">
                      {new Date(row.timestamp).toLocaleString("vi-VN")}
                    </td>
                    <td className="text-xs font-semibold text-[var(--text-primary)]">{row.actor}</td>
                    <td className="font-mono text-xs font-bold text-[var(--primary)]">{row.action}</td>
                    <td className="font-mono text-xs text-[var(--text-primary)]">{row.target}</td>
                    <td className="text-xs text-[var(--text-secondary)]">{row.reason || "—"}</td>
                    <td>
                      <StatusBadge tone={row.result === "success" ? "success" : "danger"}>
                        {row.result}
                      </StatusBadge>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-[var(--text-muted)]">
                    Chưa có thao tác quản trị nào được ghi nhận trong phiên vận hành này.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </MainLayout>
  );
}
