import { useEffect, useSyncExternalStore } from "react";

export interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  title: string | null;
  body: string;
  createdAt: string;
}

export interface ReviewsData {
  reviews: ReviewItem[];
  count: number;
  average: number;
}

export type ReviewsState = { status: "ready"; data: ReviewsData } | { status: "error" } | null;

const cache = new Map<string, ReviewsState>();
const loading = new Set<string>();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function loadReviews(slug: string) {
  if (loading.has(slug)) return;
  loading.add(slug);
  try {
    const res = await fetch(`/api/reviews?slug=${encodeURIComponent(slug)}`);
    if (!res.ok) throw new Error("Načtení se nezdařilo");
    cache.set(slug, { status: "ready", data: await res.json() });
  } catch {
    cache.set(slug, { status: "error" });
  } finally {
    loading.delete(slug);
    emit();
  }
}

export function setReviewsData(slug: string, data: ReviewsData) {
  cache.set(slug, { status: "ready", data });
  emit();
}

export function useReviews(slug: string): ReviewsState {
  const state = useSyncExternalStore(
    subscribe,
    () => cache.get(slug) ?? null,
    () => null,
  );

  useEffect(() => {
    if (!cache.has(slug)) void loadReviews(slug);
  }, [slug]);

  return state;
}
