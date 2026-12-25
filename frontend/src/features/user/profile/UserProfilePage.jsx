import { ArrowLeft, Building2, LogOut, Mail, Phone, ShieldCheck } from "lucide-react";
import { useNavigate, Navigate } from "react-router-dom";
import { MainLayout } from "../../../components/layout";
import { useUser } from "../../UserContext";
import { getRoleHomePath } from "../../../utils/authSession";
import { Button, RoleBadge, StatusBadge } from "../../../components/ui";

export default function UserProfilePage() {
  const navigate = useNavigate();
  const { user, logout, isLoading } = useUser();

  if (isLoading && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)]">
        <div className="text-sm font-medium text-[var(--color-text-muted)]">Đang tải thông tin...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const role = user.role || "user";
  const initial = (user.name || user.email || "U").charAt(0).toUpperCase();

  return (
    <MainLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button variant="danger" size="sm" onClick={logout}>
            <LogOut size={15} /> Đăng xuất
          </Button>
        </div>

        <section className="section-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-5 border-b border-[var(--color-border)] pb-6">
            <div className="flex items-center gap-4">
              <div
                className="grid h-16 w-16 place-items-center rounded-2xl border text-2xl font-bold"
                style={{
                  background: "var(--color-primary-soft)",
                  borderColor: "var(--color-primary-border)",
                  color: "var(--color-primary)",
                }}
              >
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.name || "Người dùng"}
                    className="h-full w-full rounded-2xl object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  initial
                )}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <RoleBadge role={role} />
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                    style={{
                      borderColor: "var(--color-primary-border)",
                      background: "var(--color-primary-soft)",
                      color: "var(--color-primary)",
                    }}
                  >
                    Gói {user.plan_name ? user.plan_name.toUpperCase() : user.plan_id ? "PRO" : "FREE"}
                  </span>
                </div>
                <h2 className="text-xl font-bold tracking-tight text-[var(--color-text)]">
                  {user.name || "Người dùng"}
                </h2>
              </div>
            </div>

            <StatusBadge status="active">
              <ShieldCheck className="h-3.5 w-3.5" />
              Đang hoạt động
            </StatusBadge>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
              <p className="text-xs font-semibold text-[var(--color-text-muted)]">Email</p>
              <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                <Mail className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                <span className="truncate">{user.email}</span>
              </p>
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
              <p className="text-xs font-semibold text-[var(--color-text-muted)]">Số điện thoại</p>
              <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                <Phone className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                <span>{user.phone || "Chưa cập nhật"}</span>
              </p>
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 sm:col-span-2">
              <p className="text-xs font-semibold text-[var(--color-text-muted)]">Đơn vị / Doanh nghiệp</p>
              <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                <Building2 className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                <span>{user.company || "Tài khoản cá nhân"}</span>
              </p>
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
