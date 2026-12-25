import React, { useCallback, useEffect, useState } from "react";
import { Plus, ShieldBan, Trash2 } from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, ConfirmDialog, FeedbackBanner, SearchBar, StatusBadge } from "../components/ui";
import { authedFetch } from "../api/authClient";

export default function AdminIpSecurityPage() {
  const [ips, setIps] = useState([]);
  const [rules, setRules] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [target, setTarget] = useState("");
  const [ruleType, setRuleType] = useState("deny");
  const [reason, setReason] = useState("");
  const [expiresMinutes, setExpiresMinutes] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [ipRes, ruleRes] = await Promise.all([
        authedFetch(`/v1_0/admin/ops/ips?search=${encodeURIComponent(search)}&status=${statusFilter}`),
        authedFetch("/v1_0/admin/ops/ip-rules"),
      ]);
      setIps(ipRes?.items || []);
      setRules(ruleRes?.items || []);
    } catch (err) {
      setError(err?.message || "Không thể tải dữ liệu quản lý IP.");
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddRule = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!target.trim()) {
      setError("Vui lòng nhập địa chỉ IPv4, IPv6 hoặc CIDR (VD: 203.0.113.10 hoặc 198.51.100.0/24).");
      return;
    }
    try {
      await authedFetch("/v1_0/admin/ops/ip-rules", {
        method: "POST",
        body: JSON.stringify({
          target: target.trim(),
          rule_type: ruleType,
          reason: reason.trim(),
          expires_in_minutes: expiresMinutes ? Number(expiresMinutes) : null,
        }),
      });
      setTarget("");
      setReason("");
      setExpiresMinutes("");
      setNotice("Đã áp dụng quy tắc truy cập IP tại middleware và ghi Audit Log.");
      loadData();
    } catch (err) {
      setError(err?.message || "Không thể tạo quy tắc IP.");
    }
  };

  const confirmDeleteRule = async () => {
    if (!pendingDelete) return;
    try {
      await authedFetch(`/v1_0/admin/ops/ip-rules/${pendingDelete.id}`, { method: "DELETE" });
      setNotice(`Đã gỡ bỏ quy tắc cho ${pendingDelete.target}.`);
      setPendingDelete(null);
      loadData();
    } catch (err) {
      setError(err?.message || "Không thể gỡ quy tắc IP.");
      setPendingDelete(null);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {error && <FeedbackBanner tone="error" compact message={error} onDismiss={() => setError("")} />}
        {notice && <FeedbackBanner tone="success" compact message={notice} onDismiss={() => setNotice("")} />}

        {/* Add Allowlist / Denylist Rule Form */}
        <form
          onSubmit={handleAddRule}
          className="grid gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 md:grid-cols-12 md:items-end"
        >
          <div className="md:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              IPv4 / IPv6 / CIDR
            </label>
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="VD: 203.0.113.5 hoặc 10.0.0.0/24"
              className="ds-input h-10 w-full font-mono text-xs"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Loại quy tắc
            </label>
            <select
              value={ruleType}
              onChange={(e) => setRuleType(e.target.value)}
              className="ds-input h-10 w-full text-xs"
            >
              <option value="deny">Chặn (Denylist)</option>
              <option value="allow">Cho phép (Allowlist)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Thời hạn (phút)
            </label>
            <input
              type="number"
              min="1"
              value={expiresMinutes}
              onChange={(e) => setExpiresMinutes(e.target.value)}
              placeholder="Để trống = vĩnh viễn"
              className="ds-input h-10 w-full text-xs"
            />
          </div>

          <div className="md:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Lý do áp dụng
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="VD: Nghi ngờ dò quét endpoint"
              className="ds-input h-10 w-full text-xs"
            />
          </div>

          <div className="md:col-span-2">
            <Button type="submit" variant="primary" className="w-full">
              <Plus size={15} /> Áp dụng
            </Button>
          </div>
        </form>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Tracked IPs Table */}
          <section className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)] lg:col-span-7">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-3.5">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Địa chỉ IP ghi nhận từ lưu lượng thực tế
              </h2>
              <div className="flex items-center gap-2">
                <SearchBar
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm IP..."
                  className="w-44"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="ds-input h-9 text-xs"
                >
                  <option value="all">Tất cả</option>
                  <option value="normal">Bình thường</option>
                  <option value="blocked">Đang chặn</option>
                  <option value="allowed">Allowlist</option>
                </select>
              </div>
            </header>

            <table className="ds-table w-full text-left">
              <thead>
                <tr>
                  <th>IP</th>
                  <th>Requests</th>
                  <th>Lỗi</th>
                  <th>Trạng thái</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {ips.length ? (
                  ips.map((row) => (
                    <tr key={row.ip}>
                      <td>
                        <div className="font-mono text-xs font-bold text-[var(--text-primary)]">
                          {row.ip}
                        </div>
                        <div className="max-w-[220px] truncate text-[11px] text-[var(--text-muted)]">
                          {row.user_agent || "—"}
                        </div>
                      </td>
                      <td className="font-mono text-xs tabular-nums">{row.total_requests}</td>
                      <td className="font-mono text-xs tabular-nums">{row.failed_requests}</td>
                      <td>
                        <StatusBadge
                          tone={
                            row.status === "blocked"
                              ? "danger"
                              : row.status === "allowed"
                                ? "success"
                                : "neutral"
                          }
                        >
                          {row.status === "blocked"
                            ? "Đang chặn"
                            : row.status === "allowed"
                              ? "Allowlist"
                              : "Bình thường"}
                        </StatusBadge>
                      </td>
                      <td className="text-right">
                        {row.status !== "blocked" && (
                          <button
                            type="button"
                            onClick={() => {
                              setTarget(row.ip);
                              setRuleType("deny");
                            }}
                            className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                          >
                            <ShieldBan size={13} /> Chặn
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-[var(--text-muted)]">
                      Chưa ghi nhận IP nào khớp bộ lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          {/* Active Rules List */}
          <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] lg:col-span-5 h-fit">
            <header className="border-b border-[var(--border)] px-5 py-3.5">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Quy tắc Allowlist / Denylist đang hiệu lực ({rules.length})
              </h2>
            </header>
            <div className="ds-list-divider">
              {rules.length ? (
                rules.map((r) => (
                  <div key={r.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                          {r.target}
                        </span>
                        <StatusBadge tone={r.rule_type === "deny" ? "danger" : "success"}>
                          {r.rule_type === "deny" ? "Chặn" : "Cho phép"}
                        </StatusBadge>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">{r.reason}</p>
                      <p className="font-mono text-[11px] text-[var(--text-muted)]">
                        Bởi {r.created_by} · Kích hoạt: {r.hit_count} lần
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(r)}
                      aria-label="Gỡ quy tắc"
                      className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--semantic-error-fg)] cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              ) : (
                <p className="p-6 text-center text-xs text-[var(--text-muted)]">
                  Chưa có quy tắc chặn hoặc cho phép IP nào.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        tone="danger"
        title="Gỡ bỏ quy tắc IP?"
        message={`Xác nhận gỡ quy tắc đối với ${pendingDelete?.target}? Thao tác này sẽ được ghi vào Audit Log.`}
        confirmLabel="Gỡ quy tắc"
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDeleteRule}
      />
    </MainLayout>
  );
}
