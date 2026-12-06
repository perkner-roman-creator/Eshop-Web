"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/shop/ProductCard";
import type { Product } from "@/lib/catalog";
import { formatPrice, plural } from "@/lib/format";
import { buttonClasses } from "@/lib/ui";

type SortKey = "recommended" | "price-asc" | "price-desc" | "newest";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Doporučené" },
  { value: "newest", label: "Novinky" },
  { value: "price-asc", label: "Cena: od nejnižší" },
  { value: "price-desc", label: "Cena: od nejvyšší" },
];

const SIZE_ORDER = ["XS", "S", "M", "L", "XL"];

function sortProducts(products: Product[], sort: SortKey): Product[] {
  const sorted = [...products];
  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "newest":
      return sorted.sort((a, b) => Number(b.badge === "Novinka") - Number(a.badge === "Novinka"));
    default:
      return sorted;
  }
}

function toggle<T>(set: Set<T>, value: T): Set<T> {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

export function ShopBrowser({ products }: { products: Product[] }) {
  const options = useMemo(() => {
    const sizes = SIZE_ORDER.filter((size) => products.some((p) => p.sizes.includes(size)));
    const colors = new Map<string, string>();
    for (const product of products) for (const color of product.colors) if (!colors.has(color.name)) colors.set(color.name, color.hex);
    const prices = products.map((p) => p.price);
    return {
      sizes,
      colors: [...colors].map(([name, hex]) => ({ name, hex })).sort((a, b) => a.name.localeCompare(b.name, "cs")),
      maxBound: Math.ceil(Math.max(...prices) / 100) * 100,
      minBound: Math.floor(Math.min(...prices) / 100) * 100,
    };
  }, [products]);

  const [sort, setSort] = useState<SortKey>("recommended");
  const [sizes, setSizes] = useState<Set<string>>(new Set());
  const [colors, setColors] = useState<Set<string>>(new Set());
  const [maxPrice, setMaxPrice] = useState(options.maxBound);
  const [onSale, setOnSale] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  const visible = useMemo(() => {
    const filtered = products.filter((product) => {
      if (sizes.size > 0 && !product.sizes.some((s) => sizes.has(s) && !product.soldOutSizes?.includes(s))) return false;
      if (colors.size > 0 && !product.colors.some((c) => colors.has(c.name))) return false;
      if (product.price > maxPrice) return false;
      if (onSale && !product.compareAtPrice) return false;
      return true;
    });
    return sortProducts(filtered, sort);
  }, [products, sizes, colors, maxPrice, onSale, sort]);

  const activeCount = sizes.size + colors.size + (maxPrice < options.maxBound ? 1 : 0) + (onSale ? 1 : 0);

  function resetFilters() {
    setSizes(new Set());
    setColors(new Set());
    setMaxPrice(options.maxBound);
    setOnSale(false);
  }

  const filters = (
    <div className="space-y-8">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Velikost</legend>
        <div className="flex flex-wrap gap-2">
          {options.sizes.map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={sizes.has(size)}
              onClick={() => setSizes((current) => toggle(current, size))}
              className={`h-10 min-w-12 rounded-full border px-3 text-sm font-medium transition ${
                sizes.has(size) ? "border-ink bg-ink text-ivory" : "border-line bg-paper hover:border-ink"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Barva</legend>
        <div className="flex flex-wrap gap-2.5">
          {options.colors.map((color) => (
            <button
              key={color.name}
              type="button"
              title={color.name}
              aria-label={color.name}
              aria-pressed={colors.has(color.name)}
              onClick={() => setColors((current) => toggle(current, color.name))}
              className={`size-8 rounded-full border border-black/15 transition ${
                colors.has(color.name) ? "ring-2 ring-ink ring-offset-2 ring-offset-ivory" : "hover:scale-110"
              }`}
              style={{ backgroundColor: color.hex }}
            />
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="max-price" className="mb-3 flex items-center justify-between text-sm font-semibold">
          <span>Maximální cena</span>
          <span className="font-normal text-stone">{formatPrice(maxPrice)}</span>
        </label>
        <input
          id="max-price"
          type="range"
          min={options.minBound}
          max={options.maxBound}
          step={100}
          value={maxPrice}
          onChange={(event) => setMaxPrice(Number(event.target.value))}
          className="w-full accent-accent"
        />
      </div>

      <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
        <input type="checkbox" checked={onSale} onChange={(event) => setOnSale(event.target.checked)} className="size-4 accent-accent" />
        Pouze ve slevě
      </label>

      {activeCount > 0 && (
        <button type="button" onClick={resetFilters} className="text-sm text-stone underline underline-offset-4 transition hover:text-ink">
          Zrušit všechny filtry
        </button>
      )}
    </div>
  );

  return (
    <section aria-label="Produkty" className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_1fr] lg:gap-12">
      <aside className="hidden lg:block" aria-label="Filtry">
        <h2 className="mb-6 font-display text-2xl">Filtry</h2>
        {filters}
      </aside>

      <div>
        <h2 className="sr-only">Seznam produktů</h2>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setPanelOpen((open) => !open)}
              aria-expanded={panelOpen}
              className={`${buttonClasses("secondary")} lg:hidden`}
            >
              Filtry{activeCount > 0 ? ` (${activeCount})` : ""}
            </button>
            <p className="text-sm text-stone" aria-live="polite">
              {visible.length} {plural(visible.length, "produkt", "produkty", "produktů")}
            </p>
          </div>

          <label className="flex items-center gap-3 text-sm">
            <span className="text-stone">Řadit podle</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="rounded-full border border-line bg-paper px-4 py-2 text-sm outline-none transition hover:border-ink focus:border-ink"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {panelOpen && <div className="animate-fade-in mb-8 rounded-3xl border border-line bg-paper p-6 lg:hidden">{filters}</div>}

        {visible.length === 0 ? (
          <div className="rounded-3xl bg-sand p-10 text-center">
            <p className="font-display text-2xl">Nic jsme nenašli</p>
            <p className="mt-2 text-stone">Zkuste upravit nebo zrušit některé filtry.</p>
            <button type="button" onClick={resetFilters} className={`${buttonClasses("primary")} mt-6`}>
              Zrušit filtry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">
            {visible.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 3} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
