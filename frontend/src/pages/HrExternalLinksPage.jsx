import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, ConfirmDialog, EmptyState, FeedbackBanner, Skeleton, StatusBadge } from "../components/ui";
import { authedFetch } from "../api/authClient";

const PLATFORMS = [
  { key: "all", label: "Tất cả" },
  { key: "facebook", label: "Facebook", domains: ["facebook.com", "fb.com", "fb.watch"] },
  { key: "linkedin", label: "LinkedIn", domains: ["linkedin.com", "lnkd.in"] },
  { key: "itviec", label: "ITviec", domains: ["itviec.com"] },
  { key: "topcv", label: "TopCV", domains: ["topcv.vn"] },
  { key: "vietnamworks", label: "VietnamWorks", domains: ["vietnamworks.com"] },
  { key: "careerviet", label: "CareerViet", domains: ["careerviet.vn"] },
  { key: "other", label: "Kênh khác", domains: [] },
];

const DEFAULT_TEMPLATE =
  "Chào bạn, cảm ơn bạn đã quan tâm vị trí {{job_title}}. Bạn vui lòng thực hiện bài phỏng vấn AI đánh giá năng lực tại đường dẫn: {{test_link}}";

function detectPlatform(url) {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    for (const p of PLATFORMS) {
      if (p.domains?.some((d) => host === d || host.endsWith(`.${d}`))) {
        return p.key;
      }
    }
  } catch {
    // ignore invalid partial URL while typing
  }
  return null;
}

function platformBadgeStyle(key) {
  switch (key) {
    case "facebook":
      return "bg-[#E8F1FD] text-[#1D4ED8] [.app-theme-dark_&]:bg-[#1E3354] [.app-theme-dark_&]:text-[#93C5FD]";
    case "linkedin":
      return "bg-[#E6F3FA] text-[#0A66C2] [.app-theme-dark_&]:bg-[#1B354D] [.app-theme-dark_&]:text-[#7DD3FC]";
    case "itviec":
      return "bg-[#FCEBEC] text-[#B91C1C] [.app-theme-dark_&]:bg-[#452429] [.app-theme-dark_&]:text-[#FCA5A5]";
    case "topcv":
      return "bg-[#E8F5EE] text-[#15803D] [.app-theme-dark_&]:bg-[#1D3B2B] [.app-theme-dark_&]:text-[#86EFAC]";
    default:
      return "bg-[var(--surface-secondary)] text-[var(--text-secondary)]";
  }
}

export default function HrExternalLinksPage() {
  const [links, setLinks] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [platformFilter, setPlatformFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({
    job_posting_id: "",
    platform: "facebook",
    post_url: "",
    post_title: "",
    auto_send_test_link: true,
    auto_reply_template: DEFAULT_TEMPLATE,
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [linksRes, jobsRes] = await Promise.all([
        authedFetch("/v1_0/hr/external-links"),
        authedFetch("/v1_0/job-postings/hr").catch(() => ({ items: [] })),
      ]);
      setLinks(linksRes?.items || []);
      setJobs(jobsRes?.items || (Array.isArray(jobsRes) ? jobsRes : []));
    } catch (err) {
      setError(err?.message || "Không thể tải danh sách bài đăng liên kết.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredLinks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return links.filter((item) => {
      if (platformFilter !== "all" && item.platform !== platformFilter) return false;
      if (
        q &&
        !`${item.post_title} ${item.job_posting_title} ${item.post_url} ${item.platform_label}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [links, platformFilter, search]);

  const stats = useMemo(() => {
    const autoCount = links.filter((l) => l.auto_send_test_link && l.status === "active").length;
    const uniquePlatforms = new Set(links.map((l) => l.platform)).size;
    return { total: links.length, autoCount, uniquePlatforms };
  }, [links]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormError("");
    setForm({
      job_posting_id: jobs[0]?.id ? String(jobs[0].id) : "",
      platform: "facebook",
      post_url: "",
      post_title: "",
      auto_send_test_link: true,
      auto_reply_template: DEFAULT_TEMPLATE,
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setFormError("");
    setForm({
      job_posting_id: item.job_posting_id ? String(item.job_posting_id) : "",
      platform: item.platform || "other",
      post_url: item.post_url || "",
      post_title: item.post_title || "",
      auto_send_test_link: Boolean(item.auto_send_test_link),
      auto_reply_template: item.auto_reply_template || DEFAULT_TEMPLATE,
    });
    setModalOpen(true);
  };

  const handleUrlChange = (value) => {
    const detected = detectPlatform(value);
    setForm((prev) => ({
      ...prev,
      post_url: value,
      platform: detected || prev.platform,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const trimmedUrl = form.post_url.trim();
    if (!trimmedUrl.startsWith("http://") && !trimmedUrl.startsWith("https://")) {
      setFormError("Đường dẫn bài đăng phải bắt đầu bằng http:// hoặc https://");
      return;
    }

    const chosenJob = jobs.find((j) => String(j.id) === String(form.job_posting_id));
    const payload = {
      job_posting_id: chosenJob ? Number(chosenJob.id) : null,
      job_posting_title: chosenJob?.title || "Vị trí tuyển dụng",
      platform: form.platform,
      post_url: trimmedUrl,
      post_title: form.post_title.trim(),
      auto_send_test_link: Boolean(form.auto_send_test_link),
      auto_reply_template: form.auto_reply_template.trim() || DEFAULT_TEMPLATE,
    };

    setIsSaving(true);
    try {
      if (editingId) {
        await authedFetch(`/v1_0/hr/external-links/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setNotice("Đã cập nhật liên kết bài đăng tuyển dụng.");
      } else {
        await authedFetch("/v1_0/hr/external-links", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Đã liên kết bài đăng thành công và tạo sẵn đường dẫn test phỏng vấn.");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setFormError(err?.message || "Không thể lưu liên kết bài đăng.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleAutoSend = async (item) => {
    try {
      await authedFetch(`/v1_0/hr/external-links/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ auto_send_test_link: !item.auto_send_test_link }),
      });
      setNotice(
        !item.auto_send_test_link
          ? `Đã bật cấu hình sẵn sàng gửi link test tự động cho "${item.post_title}".`
          : `Đã chuyển "${item.post_title}" sang chế độ gửi thủ công.`
      );
      loadData();
    } catch (err) {
      setError(err?.message || "Không thể cập nhật trạng thái gửi tự động.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await authedFetch(`/v1_0/hr/external-links/${deleteTarget.id}`, { method: "DELETE" });
      setNotice(`Đã gỡ liên kết "${deleteTarget.post_title}".`);
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      setError(err?.message || "Không thể gỡ liên kết bài đăng.");
    }
  };

  const buildFullTestUrl = (item) => `${window.location.origin}${item.test_invite_path || "/viec-lam"}`;

  const copyText = async (key, text, successMsg) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setNotice(successMsg);
      setTimeout(() => setCopiedId(""), 2000);
    } catch {
      setError("Không thể sao chép vào bộ nhớ tạm.");
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Metric Strip */}
        <section className="ds-metric-strip" aria-label="Tổng quan kênh liên kết">
          <div className="ds-metric-cell">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Bài đăng đã liên kết</span>
            <strong className="font-mono text-2xl font-bold text-[var(--text-primary)]">{stats.total}</strong>
            <span className="text-xs text-[var(--text-secondary)]">Đồng bộ với các vị trí tuyển dụng</span>
          </div>
          <div className="ds-metric-cell">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Sẵn sàng gửi link test tự động</span>
            <strong className="font-mono text-2xl font-bold text-[var(--text-primary)]">{stats.autoCount}</strong>
            <span className="text-xs text-[var(--text-secondary)]">Đã gắn mẫu tin nhắn & mã theo dõi nguồn</span>
          </div>
          <div className="ds-metric-cell">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Nền tảng đã kết nối</span>
            <strong className="font-mono text-2xl font-bold text-[var(--text-primary)]">{stats.uniquePlatforms}</strong>
            <span className="text-xs text-[var(--text-secondary)]">Facebook, LinkedIn, ITviec, TopCV...</span>
          </div>
        </section>

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {PLATFORMS.slice(0, 6).map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setPlatformFilter(p.key)}
                className={`rounded-[8px] border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  platformFilter === p.key
                    ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm bài đăng, vị trí..."
                className="w-56 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
            <Button variant="primary" size="sm" onClick={openCreateModal}>
              <Plus size={15} /> Liên kết bài đăng
            </Button>
          </div>
        </div>

        {error && <FeedbackBanner tone="error" compact message={error} onDismiss={() => setError("")} />}
        {notice && <FeedbackBanner tone="success" compact message={notice} onDismiss={() => setNotice("")} />}

        {/* Linked Posts Table */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5">
                <Skeleton className="h-4 w-52 rounded" />
                <Skeleton className="mt-2 h-3 w-80 rounded" />
              </div>
            ))}
          </div>
        ) : filteredLinks.length === 0 ? (
          <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-8">
            <EmptyState
              title="Chưa có bài đăng tuyển dụng nào được liên kết"
              description="Liên kết bài đăng từ Facebook, LinkedIn, ITviec, TopCV... để tạo đường dẫn test có gắn nguồn và chuẩn bị sẵn cấu hình tự động gửi link phỏng vấn."
              action={
                <Button variant="primary" size="sm" onClick={openCreateModal}>
                  <Plus size={15} /> Liên kết bài đăng đầu tiên
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)]">
            <table className="ds-table w-full text-left">
              <thead>
                <tr>
                  <th>Nền tảng</th>
                  <th>Bài đăng & Vị trí tuyển dụng</th>
                  <th>Link test phỏng vấn</th>
                  <th>Tự động gửi link test</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredLinks.map((item) => {
                  const fullTestUrl = buildFullTestUrl(item);
                  const renderedReply = (item.auto_reply_template || DEFAULT_TEMPLATE)
                    .replace(/\{\{job_title\}\}/g, item.job_posting_title)
                    .replace(/\{\{test_link\}\}/g, fullTestUrl);

                  return (
                    <tr key={item.id}>
                      <td className="whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold ${platformBadgeStyle(item.platform)}`}
                        >
                          {item.platform_label || item.platform}
                        </span>
                      </td>
                      <td className="max-w-[300px]">
                        <div className="font-semibold text-[var(--text-primary)] truncate" title={item.post_title}>
                          {item.post_title}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--text-secondary)] truncate">
                          Vị trí: <strong>{item.job_posting_title}</strong>
                        </div>
                        <a
                          href={item.post_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex max-w-full items-center gap-1 truncate font-mono text-[11px] text-[var(--primary)] hover:underline"
                        >
                          <ExternalLink size={11} className="shrink-0" />
                          <span className="truncate">{item.post_url}</span>
                        </a>
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <code className="max-w-[200px] truncate rounded bg-[var(--surface-secondary)] px-2 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                            {item.test_invite_path}
                          </code>
                          <button
                            type="button"
                            onClick={() => copyText(`link-${item.id}`, fullTestUrl, "Đã sao chép đường dẫn test phỏng vấn.")}
                            title="Sao chép link test"
                            className="rounded-md p-1.5 text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            {copiedId === `link-${item.id}` ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </td>
                      <td className="whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleAutoSend(item)}
                          className="cursor-pointer"
                          title="Nhấn để bật hoặc tắt chế độ sẵn sàng gửi tự động"
                        >
                          <StatusBadge tone={item.auto_send_test_link ? "success" : "neutral"}>
                            {item.auto_send_test_link ? "Sẵn sàng gửi tự động" : "Gửi thủ công"}
                          </StatusBadge>
                        </button>
                      </td>
                      <td className="whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              copyText(
                                `msg-${item.id}`,
                                renderedReply,
                                "Đã sao chép mẫu tin nhắn kèm link test để gửi ứng viên."
                              )
                            }
                            title="Sao chép mẫu tin nhắn kèm link test"
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)] cursor-pointer"
                          >
                            {copiedId === `msg-${item.id}` ? <Check size={13} /> : <MessageSquareText size={13} />}
                            Mẫu tin
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            title="Chỉnh sửa liên kết"
                            className="rounded-md p-1.5 text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            title="Gỡ liên kết"
                            className="rounded-md p-1.5 text-[var(--semantic-error-fg)] transition hover:bg-[var(--semantic-error-bg)] cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal (Blurred backdrop, X-only close) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hr-external-link-modal-title"
        >
          <div className="w-full max-w-2xl rounded-[16px] border border-[var(--border)] bg-[var(--surface)] shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
              <div className="flex items-center gap-2">
                <Link2 size={18} className="text-[var(--primary)]" />
                <h2 id="hr-external-link-modal-title" className="text-base font-bold text-[var(--text-primary)]">
                  {editingId ? "Chỉnh sửa liên kết bài đăng" : "Liên kết bài đăng tuyển dụng mới"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Đóng cửa sổ"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {formError && (
                <FeedbackBanner tone="error" compact message={formError} onDismiss={() => setFormError("")} />
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">Vị trí tuyển dụng liên kết</span>
                  <select
                    value={form.job_posting_id}
                    onChange={(e) => setForm((prev) => ({ ...prev, job_posting_id: e.target.value }))}
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  >
                    {jobs.length === 0 && <option value="">Tin tuyển dụng chung</option>}
                    {jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title} {j.company ? `— ${j.company}` : ""}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">Nền tảng đăng tin</span>
                  <select
                    value={form.platform}
                    onChange={(e) => setForm((prev) => ({ ...prev, platform: e.target.value }))}
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  >
                    {PLATFORMS.filter((p) => p.key !== "all").map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Đường dẫn bài đăng gốc (Facebook, LinkedIn, ITviec, TopCV...) *
                </span>
                <input
                  type="url"
                  required
                  value={form.post_url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://www.facebook.com/... hoặc https://itviec.com/..."
                  className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-primary)]">Tên gợi nhớ / Chiến dịch</span>
                <input
                  type="text"
                  value={form.post_title}
                  onChange={(e) => setForm((prev) => ({ ...prev, post_title: e.target.value }))}
                  placeholder="VD: Bài tuyển Frontend trên Group Việc làm IT Tháng 12"
                  className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Mẫu tin nhắn gửi link test phỏng vấn
                </span>
                <textarea
                  rows={3}
                  value={form.auto_reply_template}
                  onChange={(e) => setForm((prev) => ({ ...prev, auto_reply_template: e.target.value }))}
                  className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                />
                <span className="block text-[11px] text-[var(--text-muted)]">
                  Biến hỗ trợ: <code>{"{{job_title}}"}</code> (tên vị trí), <code>{"{{test_link}}"}</code> (đường dẫn phỏng vấn gắn mã nguồn).
                </span>
              </label>

              <label className="flex items-start gap-2.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)] p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.auto_send_test_link}
                  onChange={(e) => setForm((prev) => ({ ...prev, auto_send_test_link: e.target.checked }))}
                  className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
                />
                <span className="text-xs text-[var(--text-secondary)]">
                  <strong className="flex items-center gap-1 text-[var(--text-primary)]">
                    <Sparkles size={13} className="text-[var(--primary)]" /> Sẵn sàng tự động gửi link test cho ứng viên từ bài đăng này
                  </strong>
                  Lưu cấu hình mẫu tin nhắn và mã theo dõi nguồn để kết nối webhook/bot tự động trả lời bình luận hoặc tin nhắn ứng tuyển.
                </span>
              </label>

              <div className="flex justify-end gap-2 border-t border-[var(--border)] pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>
                  Hủy
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
                  {isSaving ? "Đang lưu..." : editingId ? "Lưu thay đổi" : "Lưu liên kết"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        tone="danger"
        title="Gỡ liên kết bài đăng?"
        message={`Bạn có chắc muốn gỡ liên kết "${deleteTarget?.post_title}" khỏi vị trí ${deleteTarget?.job_posting_title}?`}
        confirmLabel="Gỡ liên kết"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </MainLayout>
  );
}
