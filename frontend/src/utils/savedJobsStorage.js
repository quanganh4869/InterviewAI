const SAVED_JOBS_KEY = "aiia-saved-jobs-v1";

export function getSavedJobIds() {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(SAVED_JOBS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function toggleSavedJobId(jobId) {
  const id = String(jobId);
  const current = getSavedJobIds();
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [id, ...current];
  try {
    window.localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return { saved: !exists, ids: next };
}
