import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Clock, X } from "lucide-react";
import { authedFetch } from "../../api/authClient";

const STORAGE_KEY = "interviewai_maintenance_notice";

function formatDateTime(value) {
  if (!value) return null;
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

function formatDuration(start, end) {
  if (!start || !end) return null;
  const diffMs = new Date(end).getTime() - new Date(start).getTime();
  if (!Number.isFinite(diffMs) || diffMs <= 0) return null;
  const totalMins = Math.round(diffMs / 60000);
  if (totalMins < 60) return `${totalMins} phút`;
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return mins ? `${hrs} giờ ${mins} phút` : `${hrs} giờ`;
}

function readLocalMaintenance() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function MaintenanceBanner() {
  const [notice, setNotice] = useState(() => readLocalMaintenance());
  const [dismissedKey, setDismissedKey] = useState("");

  const fetchStatus = useCallback(async () => {
    try {
      const res = await authedFetch("/v1_0/admin/ops/maintenance/status");
      if (res && typeof res === "object") {
        setNotice(res);
      }
    } catch {
      // Fallback to local persisted notice if backend is unreachable
      const cached = readLocalMaintenance();
      if (cached) setNotice(cached);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const timer = setInterval(fetchStatus, 60000);
    const onLocalUpdate = (ev) => {
      if (ev?.detail) setNotice(ev.detail);
      else fetchStatus();
    };
    const onStorage = (ev) => {
      if (ev.key === STORAGE_KEY) {
        setNotice(readLocalMaintenance());
      }
    };
    window.addEventListener("maintenance-notice-updated", onLocalUpdate);
    window.addEventListener("storage", onStorage);
    return () => {
      clearInterval(timer);
      window.removeEventListener("maintenance-notice-updated", onLocalUpdate);
      window.removeEventListener("storage", onStorage);
    };
  }, [fetchStatus]);

  if (!notice || (!notice.enabled && !notice.announcement_active)) {
    return null;
  }

  const noticeSignature = `${notice.updated_at || ""}-${notice.scheduled_start || ""}-${notice.scheduled_end || ""}`;
  if (!notice.enabled && dismissedKey === noticeSignature) {
    return null;
  }

  const startLabel = formatDateTime(notice.scheduled_start);
  const endLabel = formatDateTime(notice.scheduled_end);
  const durationLabel = formatDuration(notice.scheduled_start, notice.scheduled_end);

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-[var(--semantic-warning-fg)]/20 bg-[var(--semantic-warning-bg)] px-4 py-2.5 text-[var(--semantic-warning-fg)] sm:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 sm:mt-0" />
          <div className="min-w-0 text-xs leading-relaxed sm:text-[13px]">
            <span className="mr-2 inline-flex items-center rounded-md bg-[var(--semantic-warning-fg)]/12 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide">
              {notice.enabled ? "Hệ thống đang bảo trì" : "Thông báo bảo trì dự kiến"}
            </span>
            <span className="font-medium">
              {notice.message || "Hệ thống sẽ tiến hành bảo trì định kỳ để nâng cấp dịch vụ."}
            </span>
            {(startLabel || endLabel) && (
              <span className="ml-0 mt-1 inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs font-semibold sm:ml-2.5 sm:mt-0">
                <Clock size={13} className="shrink-0" />
                {startLabel && <span>Bắt đầu: {startLabel}</span>}
                {startLabel && endLabel && <span>→</span>}
                {endLabel && <span>Dự kiến xong: {endLabel}</span>}
                {durationLabel && <span className="opacity-85">({durationLabel})</span>}
              </span>
            )}
          </div>
        </div>

        {!notice.enabled && (
          <button
            type="button"
            onClick={() => setDismissedKey(noticeSignature)}
            aria-label="Ẩn thông báo bảo trì"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--semantic-warning-fg)]/80 transition hover:bg-[var(--semantic-warning-fg)]/10 hover:text-[var(--semantic-warning-fg)] cursor-pointer"
          >
            <X size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
