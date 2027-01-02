/** Shared browser storage keys for the crisis exercise lab. */

export const INJECT_RUN_KEY = "na-crisis-inject-run-v1";
export const MITIGATIONS_KEY = "na-crisis-mitigations-v1";

export function loadInjectRun() {
  try {
    const raw = localStorage.getItem(INJECT_RUN_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function loadMitigations() {
  try {
    const raw = localStorage.getItem(MITIGATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMitigations(list) {
  try {
    localStorage.setItem(MITIGATIONS_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}
