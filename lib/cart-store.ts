import { useSyncExternalStore } from "react";
import { type Product, findProduct } from "@/lib/catalog";
import { SITE } from "@/lib/site";

export interface CartLine {
  productId: string;
  color: string;
  size: string;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  open: boolean;
}

const STORAGE_KEY = "fashionhub-cart-v1";
const MAX_QUANTITY = 10;
const SERVER_STATE: CartState = { lines: [], open: false };

let state: CartState = SERVER_STATE;
let hydrated = false;
const listeners = new Set<() => void>();

function isLine(value: unknown): value is CartLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.productId === "string" &&
    typeof line.color === "string" &&
    typeof line.size === "string" &&
    typeof line.quantity === "number"
  );
}

function readStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isLine) : [];
  } catch {
    return [];
  }
}

function commit(next: CartState, persist = true) {
  state = next;
  if (persist) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next.lines));
    } catch {
      // Úložiště může být zakázané (např. anonymní režim); košík pak žije jen v paměti.
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      state = { ...state, lines: readStorage() };
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): CartState {
  if (!hydrated) {
    hydrated = true;
    state = { ...state, lines: readStorage() };
  }
  return state;
}

function getServerSnapshot(): CartState {
  return SERVER_STATE;
}

export function useCart(): CartState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function lineKey(line: Pick<CartLine, "productId" | "color" | "size">): string {
  return `${line.productId}|${line.color}|${line.size}`;
}

export function addToCart(line: CartLine, openDrawer = true) {
  const current = getSnapshot();
  const key = lineKey(line);
  const existing = current.lines.find((l) => lineKey(l) === key);

  const lines = existing
    ? current.lines.map((l) =>
        lineKey(l) === key ? { ...l, quantity: Math.min(MAX_QUANTITY, l.quantity + line.quantity) } : l,
      )
    : [...current.lines, { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity) }];

  commit({ lines, open: openDrawer ? true : current.open });
}

export function updateQuantity(key: string, quantity: number) {
  const current = getSnapshot();
  const lines =
    quantity <= 0
      ? current.lines.filter((l) => lineKey(l) !== key)
      : current.lines.map((l) =>
          lineKey(l) === key ? { ...l, quantity: Math.min(MAX_QUANTITY, quantity) } : l,
        );
  commit({ ...current, lines });
}

export function removeLine(key: string) {
  updateQuantity(key, 0);
}

export function clearCart() {
  commit({ ...getSnapshot(), lines: [] });
}

export function setCartOpen(open: boolean) {
  commit({ ...getSnapshot(), open }, false);
}

export interface CartTotals {
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  remainingForFreeShipping: number;
}

export function getCartTotals(lines: CartLine[], products: readonly Product[]): CartTotals {
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotal = lines.reduce((sum, l) => sum + (findProduct(products, l.productId)?.price ?? 0) * l.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= SITE.freeShippingThreshold ? 0 : SITE.shippingCost;

  return {
    count,
    subtotal,
    shipping,
    total: subtotal + shipping,
    remainingForFreeShipping: Math.max(0, SITE.freeShippingThreshold - subtotal),
  };
}

export { MAX_QUANTITY };
