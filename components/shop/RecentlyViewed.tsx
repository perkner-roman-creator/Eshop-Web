"use client";

import { ProductCard } from "@/components/shop/ProductCard";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { useRecentlyViewed } from "@/lib/recent-store";

export function RecentlyViewed({ excludeId }: { excludeId?: string }) {
  const ids = useRecentlyViewed();
  const { getProduct } = useCatalog();
  const products = ids.filter((id) => id !== excludeId).flatMap((id) => getProduct(id) ?? []).slice(0, 4);

  if (products.length === 0) return null;

  return (
    <section className="mt-24" aria-labelledby="recent-heading">
      <h2 id="recent-heading" className="font-display text-3xl tracking-tight sm:text-4xl">
        Naposledy prohlížené
      </h2>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
        {products.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}
