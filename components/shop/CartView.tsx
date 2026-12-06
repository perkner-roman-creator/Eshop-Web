"use client";

import Link from "next/link";
import { ProductImage } from "@/components/ui/ProductImage";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ShieldIcon, TrashIcon, TruckIcon } from "@/components/ui/icons";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { lineKey, removeLine, updateQuantity, useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { SITE } from "@/lib/site";
import { useCartTotals } from "@/lib/use-cart-totals";
import { buttonClasses } from "@/lib/ui";

export function CartView() {
  const { lines } = useCart();
  const { getProduct } = useCatalog();
  const totals = useCartTotals();

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-5 py-24 text-center">
        <p className="font-display text-4xl">Váš košík je prázdný</p>
        <p className="text-stone">Prohlédněte si naši kolekci a najděte svůj nový oblíbený kousek.</p>
        <Link href="/products" className={buttonClasses("primary", "lg")}>
          Začít nakupovat
        </Link>
      </div>
    );
  }

  const progress = Math.min(100, (totals.subtotal / SITE.freeShippingThreshold) * 100);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
      <ul className="divide-y divide-line border-y border-line">
        {lines.map((line) => {
          const product = getProduct(line.productId);
          if (!product) return null;
          const key = lineKey(line);

          return (
            <li key={key} className="flex gap-5 py-6 sm:gap-6">
              <Link
                href={`/products/${product.slug}`}
                className="relative h-36 w-28 shrink-0 overflow-hidden rounded-2xl sm:h-44 sm:w-36"
                style={{ backgroundColor: product.tint }}
              >
                <ProductImage product={product} colorName={line.color} sizes="144px" />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link href={`/products/${product.slug}`} className="font-medium transition hover:text-accent">
                      {product.name}
                    </Link>
                    <p className="mt-1 text-sm text-stone">
                      {line.color} · velikost {line.size}
                    </p>
                    <p className="mt-1 text-sm text-stone">{formatPrice(product.price)} / ks</p>
                  </div>
                  <p className="whitespace-nowrap text-lg font-semibold">{formatPrice(product.price * line.quantity)}</p>
                </div>

                <div className="mt-auto flex items-center justify-between pt-4">
                  <QuantityStepper value={line.quantity} onChange={(q) => updateQuantity(key, q)} />
                  <button
                    type="button"
                    onClick={() => removeLine(key)}
                    className="flex items-center gap-2 text-sm text-stone transition hover:text-accent"
                  >
                    <TrashIcon width={18} height={18} />
                    <span className="hidden sm:inline">Odebrat</span>
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit rounded-3xl border border-line bg-paper p-7 lg:sticky lg:top-28">
        <h2 className="font-display text-2xl">Shrnutí objednávky</h2>

        <div className="mt-5 rounded-2xl bg-sand/60 p-4">
          <p className="text-sm">
            {totals.remainingForFreeShipping > 0 ? (
              <>
                Do dopravy zdarma zbývá <strong>{formatPrice(totals.remainingForFreeShipping)}</strong>
              </>
            ) : (
              <strong>Máte dopravu zdarma</strong>
            )}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-stone">Mezisoučet</dt>
            <dd>{formatPrice(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-stone">Doprava</dt>
            <dd>{totals.shipping === 0 ? "Zdarma" : formatPrice(totals.shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-4 text-lg font-semibold">
            <dt>Celkem</dt>
            <dd>{formatPrice(totals.total)}</dd>
          </div>
          <p className="text-xs text-stone">Ceny jsou uvedeny včetně DPH.</p>
        </dl>

        <Link href="/checkout" className={`${buttonClasses("primary", "lg")} mt-6 w-full`}>
          Pokračovat k pokladně
        </Link>

        <ul className="mt-6 space-y-3 text-sm text-stone">
          <li className="flex items-center gap-3">
            <TruckIcon className="shrink-0" /> Odeslání do 24 hodin
          </li>
          <li className="flex items-center gap-3">
            <ShieldIcon className="shrink-0" /> Vrácení zboží do {SITE.returnDays} dní
          </li>
        </ul>
      </aside>
    </div>
  );
}
