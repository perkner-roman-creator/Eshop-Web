"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductImage } from "@/components/ui/ProductImage";
import { CheckIcon } from "@/components/ui/icons";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { addToCart } from "@/lib/cart-store";
import { type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { OUTFITS, type Outfit } from "@/lib/outfits";
import { buttonClasses } from "@/lib/ui";

function availableSizes(product: Product): string[] {
  return product.sizes.filter((size) => !product.soldOutSizes?.includes(size));
}

function defaultSize(product: Product): string {
  const sizes = availableSizes(product);
  return sizes.includes("M") ? "M" : (sizes[0] ?? "");
}

export function OutfitSection() {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-28 sm:px-8" aria-labelledby="outfits-heading">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Inspirace</p>
      <h2 id="outfits-heading" className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">
        Nakupte celý outfit
      </h2>
      <p className="mt-4 max-w-xl text-stone">Kousky, které spolu ladí. Vyberte velikosti a přidejte celý outfit do košíku jedním kliknutím.</p>

      <div className="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-8">
        {OUTFITS.map((outfit) => (
          <OutfitCard key={outfit.id} outfit={outfit} />
        ))}
      </div>
    </section>
  );
}

function OutfitCard({ outfit }: { outfit: Outfit }) {
  const { getProduct } = useCatalog();
  const products = outfit.productIds.flatMap((id) => getProduct(id) ?? []);
  const [sizes, setSizes] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((product) => [product.id, defaultSize(product)])),
  );
  const [added, setAdded] = useState(false);
  const total = products.reduce((sum, product) => sum + product.price, 0);

  function addAll() {
    products.forEach((product, index) => {
      addToCart(
        { productId: product.id, color: product.colors[0].name, size: sizes[product.id], quantity: 1 },
        index === products.length - 1,
      );
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  }

  return (
    <article className="rounded-4xl border border-line bg-paper p-6 sm:p-8">
      <h3 className="font-display text-3xl">{outfit.name}</h3>
      <p className="mt-2 text-sm text-stone">{outfit.description}</p>

      <ul className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
        {products.map((product) => (
          <li key={product.id} className="flex flex-col">
            <Link href={`/products/${product.slug}`} className="group block">
              <div className="relative aspect-4/5 overflow-hidden rounded-2xl" style={{ backgroundColor: product.tint }}>
                <ProductImage
                  product={product}
                  sizes="(min-width: 1024px) 160px, 30vw"
                  className="transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="mt-2 line-clamp-2 text-xs font-medium leading-snug sm:text-sm">{product.name}</p>
              <p className="text-xs text-stone sm:text-sm">{formatPrice(product.price)}</p>
            </Link>
            <label className="mt-auto block pt-2">
              <span className="sr-only">Velikost: {product.name}</span>
              <select
                value={sizes[product.id]}
                onChange={(event) => setSizes((current) => ({ ...current, [product.id]: event.target.value }))}
                className="w-full rounded-full border border-line bg-ivory px-3 py-2 text-xs outline-none transition focus:border-ink sm:text-sm"
              >
                {availableSizes(product).map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <p>
          <span className="text-sm text-stone">Celkem </span>
          <span className="text-xl font-semibold">{formatPrice(total)}</span>
        </p>
        <button
          type="button"
          onClick={addAll}
          className={`${buttonClasses("primary")} ${added ? "bg-emerald-700! text-white!" : ""}`}
        >
          {added ? (
            <>
              <CheckIcon /> Přidáno do košíku
            </>
          ) : (
            "Přidat vše do košíku"
          )}
        </button>
      </div>
    </article>
  );
}
