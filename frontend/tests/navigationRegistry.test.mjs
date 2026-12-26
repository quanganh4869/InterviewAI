import test from "node:test";
import assert from "node:assert/strict";
import {
  getFlatNavigationForRole,
  getNavigationGroupsForRole,
  isNavItemActive,
  normalizeRoleKey,
  searchNavigationForRole,
} from "../src/config/navigationRegistry.js";

test("normalizeRoleKey resolves user, HR/recruiter, and admin accurately", () => {
  assert.equal(normalizeRoleKey("admin"), "admin");
  assert.equal(normalizeRoleKey("HR"), "hr");
  assert.equal(normalizeRoleKey("recruiter"), "hr");
  assert.equal(normalizeRoleKey("user"), "user");
  assert.equal(normalizeRoleKey(""), "user");
});

test("Each role has distinct grouped navigation with no duplicate paths", () => {
  for (const role of ["user", "hr", "admin"]) {
    const groups = getNavigationGroupsForRole(role);
    assert.ok(groups.length >= 4, `Role ${role} should have structured groups`);
    const flat = getFlatNavigationForRole(role);
    const paths = flat.map((i) => i.path);
    assert.equal(new Set(paths).size, paths.length, `Duplicate paths detected in role ${role}`);
  }
});

test("Role-based search strictly isolates routes across Candidate, HR, and Admin", () => {
  const userItems = searchNavigationForRole("user", "");
  assert.ok(userItems.every((i) => !i.path.startsWith("/admin") && !i.path.startsWith("/hr")));

  const hrItems = searchNavigationForRole("HR", "");
  assert.ok(hrItems.every((i) => !i.path.startsWith("/admin") && i.path !== "/luyen-phong-van"));
  assert.ok(hrItems.some((i) => i.path === "/hr/pipeline"));
  assert.ok(hrItems.some((i) => i.path === "/hr/external-links"));
  assert.ok(hrItems.some((i) => i.path === "/hr/email-templates"));

  const adminItems = searchNavigationForRole("admin", "");
  assert.ok(adminItems.some((i) => i.path === "/admin/industries"));
  assert.ok(adminItems.some((i) => i.path === "/admin/ai-engine"));
  assert.ok(adminItems.some((i) => i.path === "/admin/observability"));
  assert.ok(adminItems.some((i) => i.path === "/admin/security/ips"));
  assert.ok(adminItems.some((i) => i.path === "/admin/logs"));
  assert.ok(adminItems.some((i) => i.path === "/admin/audit-logs"));
  assert.ok(adminItems.every((i) => i.path !== "/design-system"), "Admin must not manage UI Design System");
  assert.ok(adminItems.every((i) => !i.path.startsWith("/hr")));
});

test("isNavItemActive highlights exact and nested routes accurately", () => {
  assert.equal(isNavItemActive("/viec-lam", { pathname: "/viec-lam/3", search: "" }), true);
  assert.equal(isNavItemActive("/viec-lam", { pathname: "/viec-lam-da-luu", search: "" }), false);
  assert.equal(isNavItemActive("/luyen-phong-van", { pathname: "/luyen-tap/9/phong", search: "" }), true);
  assert.equal(
    isNavItemActive("/dashboard?screen=insights", { pathname: "/dashboard/candidates/12", search: "" }),
    true
  );
  assert.equal(isNavItemActive("/admin/industries", { pathname: "/admin/industries", search: "" }), true);
  assert.equal(isNavItemActive("/hr/pipeline", { pathname: "/hr/pipeline", search: "" }), true);
});
