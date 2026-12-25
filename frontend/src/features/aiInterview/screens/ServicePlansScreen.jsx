import React, { useEffect, useState } from "react";
import { Check, Crown, Star, Zap, Loader2 } from "lucide-react";
import { Button } from "../../../components/ui";
import { useUser } from "../../UserContext";
import { authedFetch } from "../../../api/authClient";
import { dispatchNotice } from "../../../utils/notice";

function formatLimit(value, unit) {
  if (value === null || value === undefined) return `Không giới hạn ${unit}`;
  return `${value} ${unit}`;
}

export function ServicePlansScreen() {
  const { user, fetchUser } = useUser();
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadPlans = async () => {
    try {
      const data = await authedFetch("/v1_0/user/plans");
      if (Array.isArray(data)) {
        setPlans(data);
      }
    } catch (err) {
      console.error("Failed to load plans:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleSelectPlan = async (plan) => {
    setUpdatingId(plan.id);
    try {
      const updatedUser = await authedFetch(`/v1_0/user/plan/${plan.backendName.toLowerCase()}`, {
        method: "POST",
      });
      if (updatedUser) {
        fetchUser?.();
        dispatchNotice({
          tone: "success",
          title: "Gói dịch vụ",
          message: `Đã chuyển sang gói ${plan.name}.`,
        });
      }
    } catch (err) {
      dispatchNotice({
        tone: "danger",
        title: "Gói dịch vụ",
        message: err.message || "Không thể thay đổi gói dịch vụ.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-[var(--color-primary)]" />
        <span className="text-sm font-medium text-[var(--color-text-muted)]">Đang tải gói dịch vụ...</span>
      </div>
    );
  }

  const planData = plans.map((p) => {
    const nameUpper = String(p.name).toUpperCase();
    const isCurrent = user?.plan_id === p.id || (nameUpper === "FREE" && !user?.plan_id);

    let displayName = "Miễn phí";
    let displayPrice = "0đ / tháng";
    let icon = Zap;

    if (nameUpper === "PRO") {
      displayName = "Pro";
      displayPrice = `${new Intl.NumberFormat("vi-VN").format(p.price)}đ / tháng`;
      icon = Crown;
    } else if (nameUpper === "ULTRA") {
      displayName = "Ultra";
      displayPrice = `${new Intl.NumberFormat("vi-VN").format(p.price)}đ / tháng`;
      icon = Star;
    }

    return {
      id: p.id,
      name: displayName,
      backendName: p.name,
      price: displayPrice,
      features: [
        formatLimit(p.practice_sessions_per_day, "phiên luyện tập / ngày"),
        formatLimit(p.cv_upload_limit, "hồ sơ CV lưu trữ"),
        formatLimit(p.jd_upload_limit, "bản mô tả JD"),
      ],
      icon,
      current: isCurrent,
      recommended: nameUpper === "PRO",
    };
  });

  return (
    <div className="space-y-6">
      <section className="section-card flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[var(--color-primary-soft)] via-[var(--color-surface)] to-[var(--color-surface)]">
        <div className="flex items-center gap-4">
          <img
            src="/illustrations/upgrade-pro-3d.jpg"
            alt="Nâng cấp gói 3D"
            className="h-16 w-16 shrink-0 rounded-2xl border border-[var(--color-primary-border)] object-cover shadow-xs"
          />
          <div>
            <h2 className="text-lg font-extrabold text-[var(--color-text)]">Gói dịch vụ & Hạn mức</h2>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
      {planData.map((plan) => {
        const Icon = plan.icon;
        return (
          <article
            key={plan.id}
            className={`relative flex flex-col rounded-2xl border p-6 bg-[var(--color-surface)] transition-all ${
              plan.recommended
                ? "border-[var(--color-primary)] shadow-sm"
                : "border-[var(--color-border)]"
            }`}
          >
            {plan.recommended && (
              <span
                className="absolute right-5 top-5 rounded-full border px-2.5 py-1 text-xs font-semibold"
                style={{
                  borderColor: "var(--color-primary-border)",
                  background: "var(--color-primary-soft)",
                  color: "var(--color-primary)",
                }}
              >
                Phổ biến
              </span>
            )}

            <div
              className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl"
              style={{
                background: plan.recommended ? "var(--color-primary-soft)" : "var(--color-surface-muted)",
                color: plan.recommended ? "var(--color-primary)" : "var(--color-text)",
              }}
            >
              <Icon size={20} />
            </div>

            <h3 className="text-lg font-bold text-[var(--color-text)]">{plan.name}</h3>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--color-text)]">
              {plan.price}
            </p>

            <ul className="my-6 flex-1 space-y-3 border-t border-[var(--color-border)] pt-5">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2.5 text-sm text-[var(--color-text)]">
                  <Check size={16} className="shrink-0 text-[var(--color-success)]" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <Button
              variant={plan.current ? "outline" : plan.recommended ? "primary" : "secondary"}
              className="w-full"
              disabled={plan.current || updatingId !== null}
              onClick={() => handleSelectPlan(plan)}
            >
              {updatingId === plan.id ? (
                <Loader2 className="h-4 w-4 animate-spin mx-auto" />
              ) : plan.current ? (
                "Đang sử dụng"
              ) : (
                "Chọn gói"
              )}
            </Button>
          </article>
        );
      })}
      </div>
    </div>
  );
}
