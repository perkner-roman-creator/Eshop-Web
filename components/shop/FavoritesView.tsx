"use client";

import Link from "next/link";
import { ProductCard } from "@/components/shop/ProductCard";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { useFavorites } from "@/lib/favorites-store";
import { buttonClasses } from "@/lib/ui";

export function FavoritesView() {
  const ids = useFavorites();
  const { getProduct } = useCatalog();
  const products = ids.flatMap((id) => getProduct(id) ?? []);

  if (products.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-5 py-20 text-center">
        <p className="font-display text-4xl">Zatím nemáte žádné oblíbené</p>
        <p className="text-stone">Klepněte na srdíčko u produktu a uložte si ho sem na později.</p>
        <Link href="/products" className={buttonClasses("primary", "lg")}>
          Prohlédnout kolekci
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
