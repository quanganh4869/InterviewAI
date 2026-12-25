import {demoEnabled,demoUser,chooseRole} from "../api/demo";
const ACCESS_TOKEN_KEY = "aiia_access_token";
const REFRESH_TOKEN_KEY = "aiia_refresh_token";
const USER_PROFILE_KEY = "aiia_user_profile";
const ONBOARDING_DONE_KEY = "aiia_onboarding_done";
const USER_ROLE_KEY = "aiia_user_role";

export function normalizeUserRole(role) {
  const value = String(role || "")
    .trim()
    .toLowerCase();

  if (value === "candidate" || value === "user") return "user";
  if (value === "recruiter" || value === "hr") return "hr";
  if (value === "admin") return "admin";
  return "";
}

export function getRoleHomePath(role) {
  const normalizedRole = normalizeUserRole(role);
  return "/dashboard";
}

export function saveAuthSession({ accessToken, refreshToken }) {
  if (demoEnabled) return;
  if (typeof window === "undefined") return;
  if (accessToken) window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function getAccessToken() {
  if (demoEnabled) return demoUser() ? "local-demo" : "";
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(ACCESS_TOKEN_KEY) || "";
}

export function getRefreshToken() {
  if (demoEnabled) return "";
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(REFRESH_TOKEN_KEY) || "";
}

export function saveAuthUser(user) {
  if (demoEnabled) return;
  if (typeof window === "undefined") return;
  if (!user) return;
  window.localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user));
}

export function syncUserSessionFromBackend(user) {
  if (!user) return "";

  saveAuthUser(user);
  const normalizedRole = normalizeUserRole(user.role);
  if (normalizedRole) {
    saveUserRole(normalizedRole);
  }

  if (normalizedRole === "admin") {
    setOnboardingDone(true);
  } else if (typeof user.needs_role_plan_setup === "boolean") {
    setOnboardingDone(!user.needs_role_plan_setup);
  } else {
    setOnboardingDone(Boolean(user.plan_id));
  }

  return normalizedRole;
}

export function getAuthUser() {
  if (demoEnabled) return demoUser() || null;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setOnboardingDone(done) {
  if (demoEnabled) return;
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ONBOARDING_DONE_KEY, done ? "1" : "0");
}

export function isOnboardingDone() {
  if (demoEnabled) return Boolean(demoUser());
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(ONBOARDING_DONE_KEY) === "1";
}

export function saveUserRole(role) {
  if (demoEnabled) return;
  if (typeof window === "undefined") return;
  if (!role) return;
  window.localStorage.setItem(USER_ROLE_KEY, role);
}

export function getUserRole() {
  if (demoEnabled) return normalizeUserRole(demoUser()?.role);
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(USER_ROLE_KEY) || "";
}

export function clearAuthSession() {
  if (demoEnabled) return chooseRole(null);
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.localStorage.removeItem(USER_PROFILE_KEY);
  window.localStorage.removeItem(ONBOARDING_DONE_KEY);
  window.localStorage.removeItem(USER_ROLE_KEY);
}

export function clearAccessTokenOnly() {
  if (demoEnabled) return chooseRole(null);
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(USER_PROFILE_KEY);
  window.localStorage.removeItem(ONBOARDING_DONE_KEY);
  window.localStorage.removeItem(USER_ROLE_KEY);
}
