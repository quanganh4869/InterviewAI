export const THEME_STORAGE_KEY = "aiia-theme";

const normalizePreference = (value) => {
  if (value === "dark" || value === "light" || value === "system") return value;
  return "system";
};

export function getSystemPrefersDark() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveThemeMode(preference) {
  const pref = normalizePreference(preference);
  if (pref === "system") {
    return getSystemPrefersDark() ? "dark" : "light";
  }
  return pref;
}

export function getThemePreference() {
  if (typeof window === "undefined") return "light";
  return normalizePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
}

export function getStoredTheme() {
  return resolveThemeMode(getThemePreference());
}

export function applyThemeToDocument(resolvedTheme, preference = getThemePreference()) {
  if (typeof document === "undefined") return;
  const isDark = resolvedTheme === "dark";
  document.documentElement.classList.toggle("app-theme-dark", isDark);
  document.documentElement.setAttribute("data-color-mode", resolvedTheme);
  document.documentElement.setAttribute("data-theme-preference", preference);
  if (document.body) {
    document.body.classList.toggle("app-theme-dark", isDark);
  }
}

export function setStoredTheme(theme, { emit = true } = {}) {
  if (typeof window === "undefined") return "light";
  const pref = normalizePreference(theme);
  const resolved = resolveThemeMode(pref);
  window.localStorage.setItem(THEME_STORAGE_KEY, pref);
  applyThemeToDocument(resolved, pref);
  if (emit) {
    window.dispatchEvent(
      new CustomEvent("aiia:theme", { detail: { theme: resolved, preference: pref } })
    );
  }
  return resolved;
}

export function toggleStoredTheme() {
  const next = getStoredTheme() === "dark" ? "light" : "dark";
  return setStoredTheme(next);
}

export function cycleThemePreference() {
  const current = getThemePreference();
  const next = current === "light" ? "dark" : current === "dark" ? "system" : "light";
  return setStoredTheme(next);
}

export function subscribeTheme(handler) {
  if (typeof window === "undefined") return () => {};

  const notify = () => handler(getStoredTheme(), getThemePreference());

  const syncFromEvent = (event) => {
    const fromDetail = event?.detail?.theme;
    const fromPref = event?.detail?.preference;
    if (fromDetail === "dark" || fromDetail === "light") {
      handler(fromDetail, fromPref || getThemePreference());
      return;
    }
    notify();
  };

  const onStorage = (event) => {
    if (event?.key !== THEME_STORAGE_KEY) return;
    const resolved = resolveThemeMode(event?.newValue);
    applyThemeToDocument(resolved, normalizePreference(event?.newValue));
    handler(resolved, normalizePreference(event?.newValue));
  };

  const mediaQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const onMediaChange = () => {
    if (getThemePreference() === "system") {
      const resolved = resolveThemeMode("system");
      applyThemeToDocument(resolved, "system");
      handler(resolved, "system");
    }
  };

  window.addEventListener("aiia:theme", syncFromEvent);
  window.addEventListener("storage", onStorage);
  if (mediaQuery?.addEventListener) {
    mediaQuery.addEventListener("change", onMediaChange);
  }

  return () => {
    window.removeEventListener("aiia:theme", syncFromEvent);
    window.removeEventListener("storage", onStorage);
    if (mediaQuery?.removeEventListener) {
      mediaQuery.removeEventListener("change", onMediaChange);
    }
  };
}
