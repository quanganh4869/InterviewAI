const ROLE_LABEL = {
  admin: "Quản trị",
  hr: "Tuyển dụng",
  user: "Ứng viên",
};

const ROLE_CLASS = {
  admin: "role-badge-admin",
  hr: "role-badge-hr",
  user: "role-badge-user",
};

function normalizeKey(role) {
  const normalized = String(role || "user").toLowerCase();
  if (normalized.includes("admin")) return "admin";
  if (normalized.includes("hr") || normalized.includes("recruiter")) return "hr";
  return "user";
}

export function RoleBadge({ role, className = "" }) {
  const key = normalizeKey(role);

  return (
    <span className={`role-badge ${ROLE_CLASS[key]} ${className}`.trim()}>
      {ROLE_LABEL[key]}
    </span>
  );
}
