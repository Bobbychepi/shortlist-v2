"use client";
import { useMemo, useSyncExternalStore } from "react";
import { useAuth } from "@clerk/nextjs";
import { getStorageSnapshot, parseHistory, subscribeStorage } from "./analysis-storage";
export function useAnalysisHistory() {
  const { userId } = useAuth();
  const raw = useSyncExternalStore(subscribeStorage, () => getStorageSnapshot(userId), () => "");
  const history = useMemo(() => parseHistory(raw), [raw]);
  return { userId, history, latestResult: history[0] ?? null };
}
