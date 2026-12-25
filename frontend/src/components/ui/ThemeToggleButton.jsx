import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import {
  cycleThemePreference,
  getStoredTheme,
  getThemePreference,
  subscribeTheme,
} from "../../utils/themeController";

const MODE_LABELS = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

export function ThemeToggleButton({ className = "", compact = false }) {
  const [theme, setTheme] = useState(getStoredTheme);
  const [preference, setPreference] = useState(getThemePreference);
  const isDark = theme === "dark";

  useEffect(() => {
    return subscribeTheme((resolved, pref) => {
      setTheme(resolved);
      if (pref) setPreference(pref);
    });
  }, []);

  const cycle = () => {
    const resolved = cycleThemePreference();
    setTheme(resolved);
    setPreference(getThemePreference());
  };

  const Icon = preference === "system" ? Monitor : isDark ? Sun : Moon;
  const label = MODE_LABELS[preference] || MODE_LABELS[theme];
  const nextLabel =
    preference === "light" ? "Dark Mode" : preference === "dark" ? "System Mode" : "Light Mode";

  return (
    <button
      type="button"
      onClick={cycle}
      className={[
        "inline-flex items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] shadow-xs transition hover:bg-[var(--surface-hover)]",
        compact ? "h-9 px-2.5 text-xs" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={`Chế độ hiện tại: ${label}. Nhấn để chuyển sang ${nextLabel}`}
      title={`Chế độ: ${label} (Nhấn để đổi sang ${nextLabel})`}
    >
      <Icon className="h-4 w-4 text-[var(--primary)]" />
      <span className={compact ? "hidden sm:inline" : ""}>{label}</span>
    </button>
  );
}
