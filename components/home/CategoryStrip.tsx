"use client";

import Link from "next/link";
import { useRef } from "react";
import { ProductImage } from "@/components/ui/ProductImage";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import type { CategoryId, Product } from "@/lib/catalog";
import { plural } from "@/lib/format";

export interface CategoryItem {
  id: CategoryId;
  name: string;
  tint: string;
  count: number;
  product: Product;
}

export function CategoryStrip({ items }: { items: CategoryItem[] }) {
  const listRef = useRef<HTMLUListElement>(null);

  function scroll(direction: 1 | -1) {
    const list = listRef.current;
    if (list) list.scrollBy({ left: direction * list.clientWidth * 0.8, behavior: "smooth" });
  }

  return (
    <section className="mx-auto max-w-7xl px-5 pt-24 sm:px-8" aria-labelledby="categories-heading">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Kategorie</p>
          <h2 id="categories-heading" className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">
            Nakupujte podle kategorie
          </h2>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Posunout kategorie doleva"
            className="grid size-11 place-items-center rounded-full border border-line transition hover:border-ink hover:bg-ink hover:text-ivory"
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Posunout kategorie doprava"
            className="grid size-11 place-items-center rounded-full border border-line transition hover:border-ink hover:bg-ink hover:text-ivory"
          >
            <ChevronRightIcon />
          </button>
        </div>
      </div>

      <ul
        ref={listRef}
        className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-pl-5 gap-4 overflow-x-auto scroll-smooth px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-pl-8 sm:px-8 lg:gap-6 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((category) => (
          <li key={category.id} className="w-[62%] shrink-0 snap-start sm:w-[38%] md:w-[30%] lg:w-[23.5%]">
            <Link href={`/kategorie/${category.id}`} className="group block">
              <div className="relative aspect-4/5 overflow-hidden rounded-3xl" style={{ backgroundColor: category.tint }}>
                <ProductImage
                  product={category.product}
                  sizes="(min-width: 1024px) 300px, (min-width: 640px) 38vw, 62vw"
                  className="object-[50%_45%] transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl">{category.name}</h3>
                  <p className="text-sm text-stone">
                    {category.count} {plural(category.count, "produkt", "produkty", "produktů")}
                  </p>
                </div>
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line transition-all duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-ivory">
                  <ArrowRightIcon width={18} height={18} />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
