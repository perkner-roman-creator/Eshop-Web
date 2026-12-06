import { useSyncExternalStore } from "react";

const STORAGE_KEY = "fashionhub-recent-v1";
const MAX_ITEMS = 8;
const EMPTY: string[] = [];

let ids: string[] = EMPTY;
let hydrated = false;
const listeners = new Set<() => void>();

function readStorage(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string").slice(0, MAX_ITEMS) : [];
  } catch {
    return [];
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): string[] {
  if (!hydrated) {
    hydrated = true;
    ids = readStorage();
  }
  return ids;
}

export function useRecentlyViewed(): string[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export function trackViewed(productId: string) {
  const current = getSnapshot();
  if (current[0] === productId) return;

  ids = [productId, ...current.filter((id) => id !== productId)].slice(0, MAX_ITEMS);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Úložiště může být zakázané; historie pak žije jen v paměti.
  }
  listeners.forEach((listener) => listener());
}
