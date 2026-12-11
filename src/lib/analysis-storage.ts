import type { AnalysisResult } from "@/types/analysis";

const prefix = "shortlist_v2:";
const memory = new Map<string, string>();
const keyFor = (userId: string) => `${prefix}${userId}`;

export function isAnalysisResult(value: unknown): value is AnalysisResult {
  if (!value || typeof value !== "object") return false;
  const r = value as AnalysisResult;
  const score = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 100;
  return [r.id, r.createdAt, r.fileName, r.roleTitle, r.company, r.summary, r.recommendation].every(v => typeof v === "string")
    && !Number.isNaN(Date.parse(r.createdAt)) && [r.score, r.ats, r.keywordScore].every(score)
    && ["excellent", "good", "fair", "poor"].includes(r.status)
    && Array.isArray(r.sectionScores) && r.sectionScores.every(v => v && typeof v.name === "string" && typeof v.note === "string" && score(v.score))
    && Array.isArray(r.keywords) && r.keywords.every(v => v && typeof v.kw === "string" && typeof v.found === "boolean" && score(v.count) && ["Critical", "High", "Medium"].includes(v.importance))
    && Array.isArray(r.suggestions) && r.suggestions.every(v => v && [v.section, v.before, v.after].every(s => typeof s === "string"));
}

export function getStorageSnapshot(userId: string | null | undefined): string {
  if (!userId || typeof window === "undefined") return "";
  const key = keyFor(userId);
  if (memory.has(key)) return memory.get(key)!;
  try { return window.localStorage.getItem(key) || ""; } catch { return ""; }
}

export function parseHistory(raw: string): AnalysisResult[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter(isAnalysisResult).slice(0, 50) : [];
  } catch { return []; }
}

export function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("shortlist-storage", callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener("shortlist-storage", callback); };
}

function writeHistory(userId: string, history: AnalysisResult[]) {
  const key = keyFor(userId);
  const raw = JSON.stringify(history);
  try { window.localStorage.setItem(key, raw); memory.delete(key); }
  catch { memory.set(key, raw); }
  window.dispatchEvent(new Event("shortlist-storage"));
}

export function setLatestAnalysis(result: AnalysisResult, userId: string): void {
  saveAnalysis(result, userId);
}

export function saveAnalysis(result: AnalysisResult, userId: string): void {
  if (!userId || !isAnalysisResult(result)) throw new Error("Invalid analysis. Please try again.");
  const existing = parseHistory(getStorageSnapshot(userId));
  writeHistory(userId, [result, ...existing.filter(item => item.id !== result.id)].slice(0, 50));
}

export function clearAnalysisStorage(userId: string): void {
  writeHistory(userId, []);
  // Old reports had no owner and must never be assigned to a signed-in account.
  try { window.localStorage.removeItem("shortlist_latest_result"); window.localStorage.removeItem("shortlist_results"); } catch { /* Storage may be disabled. */ }
}
