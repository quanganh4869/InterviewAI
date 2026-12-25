import { useEffect, useMemo, useState } from "react";
import { Loader2, ShieldCheck, UsersRound, Plus, Pencil, Trash2, X, Calendar, Mail, FileText, Video, Download, ScrollText } from "lucide-react";
import { MainLayout } from "../../../components/layout";
import UserLogsManager from "./UserLogsManager";
import {
  Button,
  DataTable,
  DataTableState,
  DataToolbar,
  EmptyState,
  PageHeader,
  Pill,
  RoleBadge,
  SearchBar,
  StatusBadge,
  ConfirmDialog,
} from "../../../components/ui";
import { createDocumentDownloadUrl, fetchAdminUsers } from "../../../api";
import { authedFetch } from "../../../api/authClient";
import { dispatchNotice } from "../../../utils/notice";

const ROLE_FILTERS = [
  { value: "", label: "Tất cả" },
  { value: "user", label: "Ứng viên" },
  { value: "HR", label: "Tuyển dụng" },
  { value: "admin", label: "Quản trị" },
];

const USER_COLUMNS = [
  { key: "user", label: "Người dùng" },
  { key: "email", label: "Email" },
  { key: "role", label: "Quyền" },
  { key: "plan", label: "Gói" },
  { key: "created", label: "Ngày tạo" },
];

function formatDate(value) {
  if (!value) return "Chưa có";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa có";
  return date.toLocaleString("vi-VN");
}

function formatSlotLimit(value) {
  return value == null ? "Không giới hạn" : `${value} lượt`;
}

function formatSlotRatio(user) {
  const used = Number(user?.practice_slots_used_today || 0);
  const total = user?.practice_slots_total;
  return total == null ? `${used}/∞` : `${used}/${total}`;
}

function isRegularUser(role) {
  const normalized = String(role || "").toLowerCase();
  return normalized === "user" || normalized === "candidate";
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [total, setTotal] = useState(0);
  const [role, setRole] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user",
    plan_id: "",
    additional_practice_slots: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [selectedUserDetails, setSelectedUserDetails] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [detailsTab, setDetailsTab] = useState("profile");
  const [userLogCount, setUserLogCount] = useState(null);
  const [detailsForm, setDetailsForm] = useState({
    name: "",
    email: "",
    role: "user",
    plan_id: "",
    additional_practice_slots: 0,
  });

  const handleInlineRoleChange = async (targetUser, newRole) => {
    setUpdatingUserId(targetUser.id);
    try {
      const body = {
        name: targetUser.name || null,
        email: targetUser.email || null,
        role: newRole,
        plan_id: targetUser.plan_id || null,
        additional_practice_slots: targetUser.additional_practice_slots || 0,
      };
      await authedFetch(`/v1_0/admin/users/${targetUser.id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      dispatchNotice({
        tone: "success",
        title: "Quản trị",
        message: `Đã cập nhật quyền của ${targetUser.name || targetUser.email} thành ${newRole.toUpperCase()}.`,
      });
      loadUsers();
    } catch (err) {
      dispatchNotice({
        tone: "danger",
        title: "Cập nhật quyền",
        message: err.message || "Không thể cập nhật quyền.",
      });
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleInlinePlanChange = async (targetUser, newPlanId) => {
    setUpdatingUserId(targetUser.id);
    try {
      const parsedPlanId = newPlanId ? Number(newPlanId) : null;
      const body = {
        name: targetUser.name || null,
        email: targetUser.email || null,
        role: targetUser.role,
        plan_id: parsedPlanId,
        additional_practice_slots: targetUser.additional_practice_slots || 0,
      };
      await authedFetch(`/v1_0/admin/users/${targetUser.id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      const chosenPlan = plans.find((p) => p.id === parsedPlanId);
      dispatchNotice({
        tone: "success",
        title: "Quản trị",
        message: `Đã cập nhật gói của ${targetUser.name || targetUser.email} thành ${chosenPlan?.name?.toUpperCase() || "FREE"}.`,
      });
      loadUsers();
    } catch (err) {
      dispatchNotice({
        tone: "danger",
        title: "Cập nhật gói cước",
        message: err.message || "Không thể cập nhật gói cước.",
      });
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleViewUserDetails = async (targetUser, initialTab = "profile") => {
    setIsLoadingDetails(true);
    setSelectedUserDetails(null);
    setDetailsTab(initialTab);
    setUserLogCount(null);
    setShowDetailsModal(true);
    setIsEditingDetails(false);
    try {
      const data = await authedFetch(`/v1_0/admin/users/${targetUser.id}/details`);
      setSelectedUserDetails(data);
      setDetailsForm({
        name: data.name || "",
        email: data.email || "",
        role: data.role || "user",
        plan_id: data.plan_id || "",
        additional_practice_slots: data.additional_practice_slots || 0,
      });
    } catch (err) {
      dispatchNotice({
        tone: "danger",
        title: "Chi tiết người dùng",
        message: err.message || "Không thể tải chi tiết người dùng.",
      });
      setShowDetailsModal(false);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleDownloadDoc = async (docId) => {
    try {
      const res = await createDocumentDownloadUrl({ documentId: docId });
      if (res?.download_url) {
        window.open(res.download_url, "_blank");
      }
    } catch (err) {
      dispatchNotice({
        tone: "danger",
        title: "Tải tài liệu",
        message: err.message || "Không thể lấy liên kết tải tài liệu.",
      });
    }
  };

  const params = useMemo(
    () => ({ role, search, page: 1, pageSize: 50 }),
    [role, search],
  );

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAdminUsers(params);
      setUsers(data?.items || []);
      setTotal(data?.total || 0);
    } catch (error) {
      dispatchNotice({
        tone: "danger",
        title: "Quản trị",
        message: error?.message || "Không thể tải danh sách người dùng.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [params]);

  // Load plans list
  useEffect(() => {
    authedFetch("/v1_0/user/plans")
      .then((data) => {
        if (Array.isArray(data)) setPlans(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchDraft.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchDraft]);

  const handleSubmitSearch = (event) => {
    event.preventDefault();
    setSearch(searchDraft.trim());
  };

  const handleOpenCreateModal = () => {
    setFormData({
      name: "",
      email: "",
      role: "user",
      plan_id: plans[0]?.id || "",
      additional_practice_slots: 0,
    });
    setShowCreateModal(true);
  };

  // Edit modal removed in favor of editing inside Details modal.

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!formData.email) return;
    setIsSubmitting(true);
    try {
      const body = {
        name: formData.name || null,
        email: formData.email,
        role: formData.role,
        plan_id: formData.plan_id ? Number(formData.plan_id) : null,
        additional_practice_slots: isRegularUser(formData.role) ? Number(formData.additional_practice_slots || 0) : 0,
      };
      await authedFetch("/v1_0/admin/users", {
        method: "POST",
        body: JSON.stringify(body),
      });
      dispatchNotice({ tone: "success", title: "Quản trị", message: "Đã thêm người dùng mới." });
      setShowCreateModal(false);
      loadUsers();
    } catch (err) {
      dispatchNotice({
        tone: "danger",
        title: "Thêm người dùng",
        message: err.message || "Không thể thêm người dùng mới.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveUserDetails = async (e) => {
    e.preventDefault();
    if (!selectedUserDetails) return;
    setIsSubmitting(true);
    try {
      const body = {
        name: detailsForm.name || null,
        email: detailsForm.email || null,
        role: detailsForm.role,
        plan_id: detailsForm.plan_id ? Number(detailsForm.plan_id) : null,
        additional_practice_slots: isRegularUser(detailsForm.role) ? Number(detailsForm.additional_practice_slots || 0) : 0,
      };
      await authedFetch(`/v1_0/admin/users/${selectedUserDetails.id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      dispatchNotice({
        tone: "success",
        title: "Quản trị",
        message: `Đã cập nhật thông tin người dùng thành công.`,
      });
      setIsEditingDetails(false);
      const data = await authedFetch(`/v1_0/admin/users/${selectedUserDetails.id}/details`);
      setSelectedUserDetails(data);
      loadUsers();
    } catch (err) {
      dispatchNotice({
        tone: "danger",
        title: "Cập nhật người dùng",
        message: err.message || "Không thể cập nhật thông tin.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteFromDetails = () => {
    if (!selectedUserDetails) return;
    setUserToDelete({
      id: selectedUserDetails.id,
      name: selectedUserDetails.name,
      email: selectedUserDetails.email,
    });
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setIsSubmitting(true);
    try {
      await authedFetch(`/v1_0/admin/users/${userToDelete.id}`, {
        method: "DELETE",
      });
      dispatchNotice({ tone: "success", title: "Quản trị", message: "Đã xóa người dùng khỏi hệ thống." });
      setUserToDelete(null);
      setShowDetailsModal(false);
      loadUsers();
    } catch (err) {
      dispatchNotice({
        tone: "danger",
        title: "Xóa người dùng",
        message: err.message || "Không thể xóa người dùng.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-xs flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-[var(--color-surface-muted)] p-1 border border-[var(--color-border)]">
              {ROLE_FILTERS.map((item) => {
                const active = role === item.value;
                return (
                  <button
                    key={item.value || "all"}
                    type="button"
                    onClick={() => setRole(item.value)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-[var(--color-primary)] text-white shadow-xs"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <Pill tone="default">{total} tài khoản</Pill>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <form onSubmit={handleSubmitSearch} className="flex min-w-0 flex-1 gap-2 sm:w-72">
              <SearchBar
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                placeholder="Tìm tên hoặc email..."
                className="flex-1"
              />
            </form>
            <Button variant="primary" onClick={handleOpenCreateModal}>
              <Plus size={16} /> Thêm người dùng
            </Button>
          </div>
        </div>

        <DataTable columns={USER_COLUMNS}>
          {isLoading ? (
            <DataTableState colSpan={USER_COLUMNS.length}>
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--color-primary)]" />
                Đang tải người dùng...
              </span>
            </DataTableState>
          ) : null}

          {!isLoading && users.length === 0 ? (
            <DataTableState colSpan={USER_COLUMNS.length} className="p-4">
              <EmptyState title="Không tìm thấy người dùng phù hợp" />
            </DataTableState>
          ) : null}

          {!isLoading
            ? users.map((targetUser) => {
                return (
                  <tr
                    key={targetUser.id}
                    onClick={() => handleViewUserDetails(targetUser, "profile")}
                    className="cursor-pointer transition-colors hover:bg-[var(--surface-hover)]"
                  >
                    <td>
                      <div className="flex items-center gap-3">
                        <span
                          className="grid h-9 w-9 place-items-center rounded-[10px] text-sm font-bold"
                          style={{
                            background: "var(--color-primary-soft)",
                            color: "var(--color-primary)",
                          }}
                        >
                          {(targetUser.name || targetUser.email || "U").charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[var(--color-text)]">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewUserDetails(targetUser, "profile");
                              }}
                              className="text-left font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                            >
                              {targetUser.name || "Chưa cập nhật"}
                            </button>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="text-[var(--color-text-muted)]">{targetUser.email}</td>
                    <td>
                      <RoleBadge role={targetUser.role} />
                    </td>
                    <td>
                      <StatusBadge status="active" tone={targetUser.plan_name?.toUpperCase() === "FREE" ? "neutral" : "success"}>
                        {targetUser.plan_name?.toUpperCase() || "FREE"}
                      </StatusBadge>
                    </td>
                    <td className="text-[var(--color-text-muted)]">
                      <div className="flex items-center justify-between gap-2">
                        <span>{formatDate(targetUser.created_at)}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewUserDetails(targetUser, "logs");
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
                        >
                          <ScrollText size={13} /> Log
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            : null}
        </DataTable>
      </div>

      {/* Modal Thêm người dùng mới */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] transition-colors"
            >
              <X size={18} />
            </button>
            <h3 className="mb-4 text-base font-bold text-[var(--color-text)]">Thêm người dùng mới</h3>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <label className="block">
                <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Tên người dùng</span>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  className="ds-input w-full mt-1.5 px-3 py-2"
                />
              </label>

              <label className="block">
                <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Địa chỉ Email *</span>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@example.com"
                  className="ds-input w-full mt-1.5 px-3 py-2"
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Quyền hạn</span>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="ds-input w-full mt-1.5 px-3"
                  >
                    <option value="user">User</option>
                    <option value="HR">HR</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Gói cước</span>
                  <select
                    value={formData.plan_id}
                    onChange={(e) => setFormData({ ...formData, plan_id: e.target.value })}
                    className="ds-input w-full mt-1.5 px-3"
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {isRegularUser(formData.role) ? (
                <label className="block">
                  <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Lượt luyện tập cộng thêm/ngày</span>
                  <input
                    type="number"
                    min="0"
                    value={formData.additional_practice_slots}
                    onChange={(e) => setFormData({ ...formData, additional_practice_slots: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                    placeholder="Ví dụ: 5"
                    className="ds-input w-full mt-1.5 px-3 py-2 font-bold"
                  />
                </label>
              ) : null}

              <div className="flex gap-3 justify-end pt-2">
                <Button type="button" variant="ghost" onClick={() => setShowCreateModal(false)}>
                  Hủy
                </Button>
                <Button type="submit" variant="primary" isLoading={isSubmitting}>
                  Thêm tài khoản
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hộp thoại xác nhận xóa người dùng */}
      <ConfirmDialog
        open={Boolean(userToDelete)}
        title="Xóa tài khoản người dùng?"
        message={
          <div className="space-y-2">
            <p>Bạn có chắc chắn muốn xóa tài khoản <strong>{userToDelete?.name || userToDelete?.email}</strong> không?</p>
            <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 [.app-theme-dark_&]:text-rose-200">
              Toàn bộ hồ sơ CV, JD, phân tích và lịch sử phỏng vấn của tài khoản này sẽ bị xóa vĩnh viễn.
            </p>
          </div>
        }
        confirmLabel="Xóa tài khoản"
        isSubmitting={isSubmitting}
        onCancel={() => setUserToDelete(null)}
        onConfirm={handleDeleteUser}
      />

      {/* Modal Chi tiết người dùng & Quản lý Log */}
      {showDetailsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/45 p-4 backdrop-blur-md">
          <div
            className="relative my-8 w-full max-w-5xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowDetailsModal(false)}
              aria-label="Đóng cửa sổ"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4 pr-10">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--color-text)]">
                <UsersRound className="h-5 w-5 text-[var(--color-primary)]" />
                {selectedUserDetails ? `${selectedUserDetails.name || selectedUserDetails.email}` : "Hồ sơ người dùng"}
              </h3>

              {selectedUserDetails && (
                <div className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1">
                  <button
                    type="button"
                    onClick={() => setDetailsTab("profile")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      detailsTab === "profile"
                        ? "bg-[var(--color-primary)] text-white shadow-xs"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    }`}
                  >
                    <UsersRound size={13} /> Hồ sơ & Hoạt động
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailsTab("logs")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      detailsTab === "logs"
                        ? "bg-[var(--color-primary)] text-white shadow-xs"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    }`}
                  >
                    <ScrollText size={13} /> Quản lý Log
                    {userLogCount !== null && (
                      <span className="ml-0.5 rounded-full bg-black/15 px-1.5 py-0.5 font-mono text-[10px]">
                        {userLogCount}
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>

            {isLoadingDetails ? (
              <div className="flex h-64 flex-col items-center justify-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-[var(--color-primary)]" />
                <span className="text-sm font-semibold text-[var(--color-text-muted)]">Đang tải thông tin...</span>
              </div>
            ) : selectedUserDetails ? (
              detailsTab === "logs" ? (
                <UserLogsManager
                  userId={selectedUserDetails.id}
                  userEmail={selectedUserDetails.email}
                  onTotalChange={setUserLogCount}
                />
              ) : (
              <div className="space-y-6">
                {/* User Summary Card */}
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-5 grid gap-4 md:grid-cols-4 items-center">
                  {isEditingDetails ? (
                    <>
                      {/* Name & Email Inputs */}
                      <div className="md:col-span-2 space-y-3">
                        <label className="block">
                          <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Tên người dùng</span>
                          <input
                            type="text"
                            value={detailsForm.name}
                            onChange={(e) => setDetailsForm({ ...detailsForm, name: e.target.value })}
                            className="ds-input w-full mt-1 px-3 py-2 text-sm font-bold"
                            placeholder="Tên người dùng"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Địa chỉ Email</span>
                          <input
                            type="email"
                            value={detailsForm.email}
                            onChange={(e) => setDetailsForm({ ...detailsForm, email: e.target.value })}
                            className="ds-input w-full mt-1 px-3 py-2 text-sm"
                            placeholder="name@example.com"
                          />
                        </label>
                      </div>

                      {/* Role & Plan selects */}
                      <div className="space-y-3">
                        <label className="block">
                          <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Quyền hạn</span>
                          <select
                            value={detailsForm.role}
                            onChange={(e) => setDetailsForm({ ...detailsForm, role: e.target.value })}
                            className="ds-input w-full mt-1 px-2.5 py-1.5 text-xs font-semibold bg-[var(--color-surface)] border-[var(--color-border)] rounded-[10px]"
                          >
                            <option value="user">User</option>
                            <option value="HR">HR</option>
                          </select>
                        </label>
                        <label className="block">
                          <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Gói cước</span>
                          <select
                            value={detailsForm.plan_id || ""}
                            onChange={(e) => setDetailsForm({ ...detailsForm, plan_id: e.target.value })}
                            className="ds-input w-full mt-1 px-2.5 py-1.5 text-xs font-semibold bg-[var(--color-surface)] border-[var(--color-border)] rounded-[10px]"
                          >
                            {plans.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name.toUpperCase()}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      {isRegularUser(detailsForm.role) ? (
                        <div>
                          <label className="block">
                            <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Lượt luyện tập cộng thêm/ngày</span>
                            <div className="mt-1 flex items-center gap-1.5">
                              <button
                                type="button"
                                className="h-9 w-9 rounded-lg border border-[var(--color-border)] font-black text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]"
                                onClick={() =>
                                  setDetailsForm((current) => ({
                                    ...current,
                                    additional_practice_slots: Math.max(0, Number(current.additional_practice_slots || 0) - 1),
                                  }))
                                }
                                title="Trừ 1 lượt"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min="0"
                                value={detailsForm.additional_practice_slots}
                                onChange={(e) => setDetailsForm({ ...detailsForm, additional_practice_slots: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                                className="ds-input w-24 px-3 py-2 text-sm font-bold text-center"
                              />
                              <button
                                type="button"
                                className="h-9 w-9 rounded-lg border border-[var(--color-border)] font-black text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]"
                                onClick={() =>
                                  setDetailsForm((current) => ({
                                    ...current,
                                    additional_practice_slots: Number(current.additional_practice_slots || 0) + 1,
                                  }))
                                }
                                title="Thêm 1 lượt"
                              >
                                +
                              </button>
                            </div>
                          </label>
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <>
                      {/* Name & Email Read-Only */}
                      <div className="flex items-center gap-4 md:col-span-2">
                        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-blue-100 text-2xl font-bold text-blue-700">
                          {(selectedUserDetails.name || selectedUserDetails.email || "U").charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <h4 className="text-lg font-bold text-[var(--color-text)] truncate">{selectedUserDetails.name || "Chưa cập nhật"}</h4>
                          <p className="text-sm text-[var(--color-text-muted)] flex items-center gap-1.5 mt-0.5 truncate">
                            <Mail size={14} /> {selectedUserDetails.email}
                          </p>
                        </div>
                      </div>

                      {/* Role & Plan badges */}
                      <div>
                        <p className="text-xs font-bold uppercase text-[var(--color-text-muted)]">Vai trò & Gói</p>
                        <div className="flex gap-2 items-center mt-1.5">
                          <RoleBadge role={selectedUserDetails.role} />
                          <StatusBadge status="active" tone={selectedUserDetails.plan_name?.toUpperCase() === "FREE" ? "neutral" : "success"}>
                            {selectedUserDetails.plan_name?.toUpperCase() || "FREE"}
                          </StatusBadge>
                        </div>
                      </div>

                      {/* Joined Date */}
                      <div className="space-y-1">
                        <div>
                          <p className="text-xs font-bold uppercase text-[var(--color-text-muted)]">Ngày tham gia</p>
                          <p className="text-sm font-bold text-[var(--color-text)] flex items-center gap-1.5 mt-0.5">
                            <Calendar size={14} className="text-[var(--color-text-muted)]" />
                            {formatDate(selectedUserDetails.created_at)}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {isRegularUser(selectedUserDetails.role) ? (
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-black text-[var(--color-text)]">Lượt luyện tập hôm nay</h4>
                        <p className="text-xs font-semibold text-[var(--color-text-muted)]">
                          Tổng lượt = giới hạn theo gói + lượt cộng thêm do admin cấp.
                        </p>
                      </div>
                      <Pill tone="default">{formatSlotRatio(selectedUserDetails)} đã dùng</Pill>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                      <div className="rounded-lg bg-[var(--color-surface-muted)] p-3">
                        <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Theo gói</p>
                        <p className="text-lg font-black mt-1 text-blue-600">{formatSlotLimit(selectedUserDetails.practice_slots_base)}</p>
                      </div>
                      <div className="rounded-lg bg-[var(--color-surface-muted)] p-3">
                        <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Cộng thêm</p>
                        <p className="text-lg font-black mt-1 text-indigo-600">+{selectedUserDetails.additional_practice_slots || 0} lượt</p>
                      </div>
                      <div className="rounded-lg bg-[var(--color-surface-muted)] p-3">
                        <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Số lượt có</p>
                        <p className="text-lg font-black mt-1 text-emerald-600">{formatSlotLimit(selectedUserDetails.practice_slots_total)}</p>
                      </div>
                      <div className="rounded-lg bg-[var(--color-surface-muted)] p-3">
                        <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Đã dùng</p>
                        <p className="text-lg font-black mt-1 text-purple-600">{selectedUserDetails.practice_slots_used_today || 0} lượt</p>
                      </div>
                      <div className="rounded-lg bg-[var(--color-surface-muted)] p-3">
                        <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Còn lại</p>
                        <p className="text-lg font-black mt-1 text-amber-600">{formatSlotLimit(selectedUserDetails.practice_slots_remaining_today)}</p>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Statistics Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="border border-[var(--color-border)] rounded-xl p-4 text-center bg-[var(--color-surface)]">
                    <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Tổng số CV</p>
                    <p className="text-2xl font-black mt-1 text-blue-600">
                      {selectedUserDetails.documents?.filter(d => d.document_type === "CV").length || 0}
                    </p>
                  </div>
                  <div className="border border-[var(--color-border)] rounded-xl p-4 text-center bg-[var(--color-surface)]">
                    <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Tổng số JD</p>
                    <p className="text-2xl font-black mt-1 text-amber-600">
                      {selectedUserDetails.documents?.filter(d => d.document_type === "JD").length || 0}
                    </p>
                  </div>
                  <div className="border border-[var(--color-border)] rounded-xl p-4 text-center bg-[var(--color-surface)]">
                    <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Lượt phỏng vấn</p>
                    <p className="text-2xl font-black mt-1 text-purple-600">
                      {selectedUserDetails.interviews?.length || 0}
                    </p>
                  </div>
                  <div className="border border-[var(--color-border)] rounded-xl p-4 text-center bg-[var(--color-surface)]">
                    <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase">Điểm trung bình</p>
                    <p className="text-2xl font-black mt-1 text-emerald-600">
                      {selectedUserDetails.interviews?.filter(i => i.overall_score !== null).length > 0
                        ? `${Math.round(selectedUserDetails.interviews.reduce((acc, curr) => acc + (curr.overall_score || 0), 0) / selectedUserDetails.interviews.filter(i => i.overall_score !== null).length)}%`
                        : "N/A"
                      }
                    </p>
                  </div>
                </div>

                {/* Lists Grid */}
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Documents Section */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-[var(--color-text)] flex items-center gap-1.5">
                      <FileText size={16} className="text-blue-600" /> Danh sách tài liệu ({selectedUserDetails.documents?.length || 0})
                    </h4>
                    <div className="max-h-64 overflow-y-auto border border-[var(--color-border)] rounded-xl bg-[var(--color-surface)]">
                      {selectedUserDetails.documents && selectedUserDetails.documents.length > 0 ? (
                        <table className="w-full text-sm border-collapse text-left">
                          <thead>
                            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs font-bold uppercase text-[var(--color-text-muted)]">
                              <th className="p-3">Tài liệu</th>
                              <th className="p-3">Loại</th>
                              <th className="p-3 text-right">Tải về</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedUserDetails.documents.map((doc) => (
                              <tr key={doc.id} className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface-muted)] transition-colors">
                                <td className="p-3 font-semibold truncate max-w-[200px]" title={doc.file_name}>
                                  {doc.file_name}
                                </td>
                                <td className="p-3">
                                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-[6px] ${doc.document_type === "CV" ? "bg-blue-50 text-blue-700 border border-blue-100" : "bg-amber-50 text-amber-700 border border-amber-100"}`}>
                                    {doc.document_type}
                                  </span>
                                </td>
                                <td className="p-3 text-right">
                                  <button
                                    onClick={() => handleDownloadDoc(doc.id)}
                                    className="p-1.5 rounded-lg hover:bg-[var(--color-border)] text-blue-600 transition-colors"
                                    title="Tải tệp gốc"
                                  >
                                    <Download size={15} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <p className="p-8 text-center text-xs text-[var(--color-text-muted)]">Người dùng chưa tải lên tài liệu nào.</p>
                      )}
                    </div>
                  </div>

                  {/* Interview History Section */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-[var(--color-text)] flex items-center gap-1.5">
                      <Video size={16} className="text-purple-600" /> Lịch sử phỏng vấn ({selectedUserDetails.interviews?.length || 0})
                    </h4>
                    <div className="max-h-64 overflow-y-auto border border-[var(--color-border)] rounded-xl bg-[var(--color-surface)]">
                      {selectedUserDetails.interviews && selectedUserDetails.interviews.length > 0 ? (
                        <table className="w-full text-sm border-collapse text-left">
                          <thead>
                            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs font-bold uppercase text-[var(--color-text-muted)]">
                              <th className="p-3">Vị trí</th>
                              <th className="p-3">Điểm</th>
                              <th className="p-3 text-right">Xem báo cáo</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedUserDetails.interviews.map((session) => (
                              <tr key={session.id} className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface-muted)] transition-colors">
                                <td className="p-3 font-semibold truncate max-w-[200px]" title={session.job_posting_title || "Luyện tập tự do"}>
                                  {session.job_posting_title || (session.session_type === "practice" ? "Luyện tập tự do" : "Phỏng vấn chính thức")}
                                </td>
                                <td className="p-3 font-bold text-[var(--color-text)]">
                                  {session.overall_score !== null ? (
                                    <span className={`inline-block text-xs px-2 py-0.5 rounded-[6px] ${session.overall_score >= 70 ? "bg-emerald-50 text-emerald-700" : session.overall_score >= 50 ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`}>
                                      {Math.round(session.overall_score)}%
                                    </span>
                                  ) : (
                                    <span className="text-xs text-[var(--color-text-muted)] font-normal">{session.status}</span>
                                  )}
                                </td>
                                <td className="p-3 text-right">
                                  {session.status === "completed" && session.overall_score !== null ? (
                                    <button
                                      onClick={() => {
                                        setShowDetailsModal(false);
                                        window.open(`/phong-van/${session.id}/ket-qua`, "_blank");
                                      }}
                                      className="text-xs font-bold text-purple-600 hover:text-purple-800 hover:underline"
                                    >
                                      Báo cáo
                                    </button>
                                  ) : (
                                    <span className="text-xs text-[var(--color-text-muted)]">-</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <p className="p-8 text-center text-xs text-[var(--color-text-muted)]">Người dùng chưa thực hiện cuộc phỏng vấn nào.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              )
            ) : (
              <p className="text-center p-8 text-sm text-[var(--color-text-muted)]">Không tìm thấy thông tin người dùng.</p>
            )}

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[var(--color-border)]">
              {isEditingDetails ? (
                <>
                  <Button variant="ghost" onClick={() => setIsEditingDetails(false)} disabled={isSubmitting}>
                    Hủy
                  </Button>
                  <Button variant="primary" onClick={handleSaveUserDetails} isLoading={isSubmitting}>
                    Lưu thay đổi
                  </Button>
                </>
              ) : (
                <>
                  {selectedUserDetails && !selectedUserDetails.is_fixed_admin && (
                    <>
                      <Button variant="danger" onClick={handleDeleteFromDetails} disabled={isSubmitting}>
                        Xóa người dùng
                      </Button>
                      <Button variant="ghost" onClick={() => setIsEditingDetails(true)}>
                        Chỉnh sửa
                      </Button>
                    </>
                  )}
                  <Button variant="ghost" onClick={() => setShowDetailsModal(false)}>
                    Đóng
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
