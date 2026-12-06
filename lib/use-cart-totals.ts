"use client";

import { useCatalog } from "@/components/providers/CatalogProvider";
import { getCartTotals, useCart, type CartTotals } from "@/lib/cart-store";

export function useCartTotals(): CartTotals {
  const { lines } = useCart();
  const { products } = useCatalog();
  return getCartTotals(lines, products);
}
