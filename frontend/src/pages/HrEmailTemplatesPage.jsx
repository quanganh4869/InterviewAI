import React, { useEffect, useState } from "react";
import { Copy, Mail, RotateCcw, Save } from "lucide-react";
import { MainLayout } from "../components/layout";
import { Button, FeedbackBanner } from "../components/ui";
import { authedFetch } from "../api/authClient";

const STORAGE_KEY = "aiia-hr-email-templates-v1";

const DEFAULT_TEMPLATES = [
  {
    id: "invite_next_round",
    name: "Mời phỏng vấn vòng tiếp theo",
    subject: "Thư mời phỏng vấn vòng tiếp theo — [Tên vị trí]",
    body: "Chào [Tên ứng viên],\n\nCảm ơn bạn đã hoàn thành buổi phỏng vấn trực tuyến cho vị trí [Tên vị trí]. Bộ phận tuyển dụng trân trọng mời bạn tham gia vòng trao đổi tiếp theo.\n\nVui lòng phản hồi khung giờ thuận tiện trong tuần này.\n\nTrân trọng,\nBộ phận Tuyển dụng",
  },
  {
    id: "request_more_info",
    name: "Yêu cầu bổ sung hồ sơ / thông tin",
    subject: "Bổ sung thông tin ứng tuyển — [Tên vị trí]",
    body: "Chào [Tên ứng viên],\n\nChúng tôi đã nhận được hồ sơ của bạn cho vị trí [Tên vị trí]. Để thuận tiện cho bước đánh giá tiếp theo, bạn vui lòng bổ sung thêm thông tin kinh nghiệm hoặc tài liệu liên quan.\n\nTrân trọng,\nBộ phận Tuyển dụng",
  },
  {
    id: "result_notice",
    name: "Thông báo kết quả phỏng vấn",
    subject: "Thông báo kết quả ứng tuyển — [Tên vị trí]",
    body: "Chào [Tên ứng viên],\n\nCảm ơn bạn đã dành thời gian tham gia phỏng vấn cho vị trí [Tên vị trí]. Chúng tôi xin gửi thông báo cập nhật về kết quả đánh giá từ hội đồng tuyển dụng.\n\nTrân trọng,\nBộ phận Tuyển dụng",
  },
];

function loadTemplates() {
  if (typeof window === "undefined") return DEFAULT_TEMPLATES;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_TEMPLATES;
  } catch {
    return DEFAULT_TEMPLATES;
  }
}

export default function HrEmailTemplatesPage() {
  const [templates, setTemplates] = useState(loadTemplates);
  const [selectedId, setSelectedId] = useState(() => loadTemplates()[0].id);
  const [notice, setNotice] = useState("");

  const active = templates.find((t) => t.id === selectedId) || templates[0];

  useEffect(() => {
    let mounted = true;
    authedFetch("/v1_0/hr/email-templates")
      .then((res) => {
        if (!mounted || !Array.isArray(res?.items) || !res.items.length) return;
        setTemplates(res.items);
        setSelectedId((prev) => (res.items.some((t) => t.id === prev) ? prev : res.items[0].id));
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const updateActive = (patch) => {
    setNotice("");
    setTemplates((prev) => prev.map((t) => (t.id === active.id ? { ...t, ...patch } : t)));
  };

  const handleSave = async () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
    } catch {
      // ignore
    }
    try {
      await authedFetch(`/v1_0/hr/email-templates/${encodeURIComponent(active.id)}`, {
        method: "PUT",
        body: JSON.stringify({
          name: active.name,
          subject: active.subject,
          body: active.body,
        }),
      });
    } catch {
      // fallback already cached locally
    }
    setNotice("Đã lưu mẫu email tuyển dụng.");
  };

  const handleReset = async () => {
    setTemplates(DEFAULT_TEMPLATES);
    window.localStorage.removeItem(STORAGE_KEY);
    try {
      const res = await authedFetch("/v1_0/hr/email-templates/reset", { method: "POST" });
      if (Array.isArray(res?.items) && res.items.length) {
        setTemplates(res.items);
      }
    } catch {
      // fallback already reset locally
    }
    setNotice("Đã khôi phục mẫu email mặc định.");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${active.subject}\n\n${active.body}`);
      setNotice("Đã sao chép tiêu đề và nội dung mẫu email.");
    } catch {
      setNotice("Không thể sao chép tự động, vui lòng bôi đen nội dung.");
    }
  };

  const openMailClient = () => {
    const href = `mailto:?subject=${encodeURIComponent(active.subject)}&body=${encodeURIComponent(active.body)}`;
    window.location.href = href;
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Chỉnh sửa và tái sử dụng các mẫu thư liên hệ ứng viên. Thao tác &ldquo;Soạn email&rdquo; mở trình gửi thư của bạn, không tự động gửi khi chưa xác nhận.
          </p>
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw size={14} /> Khôi phục mặc định
          </Button>
        </div>

        {notice && (
          <FeedbackBanner tone="success" compact message={notice} onDismiss={() => setNotice("")} />
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          <aside className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] lg:col-span-4 h-fit ds-list-divider">
            {templates.map((tpl) => {
              const isCurrent = tpl.id === active.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedId(tpl.id)}
                  className={`flex w-full items-center justify-between gap-2 px-4 py-3.5 text-left text-sm transition cursor-pointer ${
                    isCurrent
                      ? "bg-[var(--primary-soft)] font-bold text-[var(--primary)]"
                      : "text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                  }`}
                >
                  <span className="truncate">{tpl.name}</span>
                </button>
              );
            })}
          </aside>

          <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-8 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                Tiêu đề email
              </label>
              <input
                type="text"
                value={active.subject}
                onChange={(e) => updateActive({ subject: e.target.value })}
                className="ds-input h-11 w-full"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
                Nội dung mẫu
              </label>
              <textarea
                rows={9}
                value={active.body}
                onChange={(e) => updateActive({ body: e.target.value })}
                className="ds-input w-full py-2.5 text-sm leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border)] pt-4">
              <Button variant="outline" onClick={handleCopy}>
                <Copy size={15} /> Sao chép mẫu
              </Button>
              <Button variant="secondary" onClick={openMailClient}>
                <Mail size={15} /> Soạn email
              </Button>
              <Button variant="primary" onClick={handleSave}>
                <Save size={15} /> Lưu mẫu
              </Button>
            </div>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}
