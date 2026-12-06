import { useSyncExternalStore } from "react";

const STORAGE_KEY = "fashionhub-favorites-v1";
const EMPTY: string[] = [];

let ids: string[] = EMPTY;
let hydrated = false;
const listeners = new Set<() => void>();

function readStorage(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      ids = readStorage();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): string[] {
  if (!hydrated) {
    hydrated = true;
    ids = readStorage();
  }
  return ids;
}

export function useFavorites(): string[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export function toggleFavorite(productId: string) {
  const current = getSnapshot();
  ids = current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Úložiště může být zakázané; oblíbené pak žijí jen v paměti.
  }
  emit();
}
