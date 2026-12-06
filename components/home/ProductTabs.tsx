"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ProductCard } from "@/components/shop/ProductCard";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { Product } from "@/lib/catalog";
import { buttonClasses } from "@/lib/ui";

export interface ProductGroup {
  id: string;
  label: string;
  products: Product[];
}

export function ProductTabs({ groups }: { groups: ProductGroup[] }) {
  const [active, setActive] = useState(groups[0].id);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const current = groups.find((group) => group.id === active) ?? groups[0];

  function onKeyDown(event: React.KeyboardEvent, index: number) {
    const last = groups.length - 1;
    const next =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1) : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1) : null;
    if (next === null) return;
    event.preventDefault();
    setActive(groups[next].id);
    tabRefs.current[groups[next].id]?.focus();
  }

  return (
    <section className="mx-auto max-w-7xl px-5 pt-28 sm:px-8" aria-labelledby="picks-heading">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Výběr pro vás</p>
          <h2 id="picks-heading" className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">
            Objevte naši kolekci
          </h2>
        </div>
        <Link href="/products" className={buttonClasses("ghost")}>
          Zobrazit vše <ArrowRightIcon width={16} height={16} />
        </Link>
      </div>

      <div role="tablist" aria-label="Výběr produktů" className="mt-8 flex flex-wrap gap-2">
        {groups.map((group, index) => {
          const selected = group.id === active;
          return (
            <button
              key={group.id}
              ref={(node) => {
                tabRefs.current[group.id] = node;
              }}
              type="button"
              role="tab"
              id={`tab-${group.id}`}
              aria-selected={selected}
              aria-controls={`panel-${group.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(group.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={`rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                selected ? "border-ink bg-ink text-ivory" : "border-line bg-paper hover:border-ink"
              }`}
            >
              {group.label} <span className={selected ? "text-ivory/60" : "text-stone"}>({group.products.length})</span>
            </button>
          );
        })}
      </div>

      <div
        key={current.id}
        role="tabpanel"
        id={`panel-${current.id}`}
        aria-labelledby={`tab-${current.id}`}
        className="animate-fade-in mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6"
      >
        {current.products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
