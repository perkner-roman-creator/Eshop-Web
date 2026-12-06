"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CloseIcon, TrashIcon } from "@/components/ui/icons";
import { ProductImage } from "@/components/ui/ProductImage";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { lineKey, removeLine, setCartOpen, updateQuantity, useCart } from "@/lib/cart-store";
import { formatPrice, plural } from "@/lib/format";
import { SITE } from "@/lib/site";
import { useCartTotals } from "@/lib/use-cart-totals";
import { buttonClasses } from "@/lib/ui";

export function CartDrawer() {
  const { lines, open } = useCart();
  const { getProduct } = useCatalog();
  const totals = useCartTotals();

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  const progress = Math.min(100, (totals.subtotal / SITE.freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Nákupní košík">
      <button
        type="button"
        aria-label="Zavřít košík"
        onClick={() => setCartOpen(false)}
        className="animate-fade-in absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
      />

      <aside className="animate-slide-in-right absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-display text-2xl">
            Košík{" "}
            <span className="font-sans text-sm text-stone">
              ({totals.count} {plural(totals.count, "kus", "kusy", "kusů")})
            </span>
          </h2>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            autoFocus
            className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-sand"
            aria-label="Zavřít košík"
          >
            <CloseIcon />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <p className="font-display text-2xl">Váš košík je prázdný</p>
            <p className="text-sm text-stone">Prohlédněte si novinky a najděte svůj nový oblíbený kousek.</p>
            <Link href="/products" onClick={() => setCartOpen(false)} className={buttonClasses("primary")}>
              Pokračovat v nákupu
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-line bg-sand/60 px-6 py-4">
              <p className="text-sm">
                {totals.remainingForFreeShipping > 0 ? (
                  <>
                    Do dopravy zdarma zbývá <strong>{formatPrice(totals.remainingForFreeShipping)}</strong>
                  </>
                ) : (
                  <strong>Máte dopravu zdarma 🎉</strong>
                )}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {lines.map((line) => {
                const product = getProduct(line.productId);
                if (!product) return null;
                const key = lineKey(line);

                return (
                  <li key={key} className="flex gap-4 py-5">
                    <Link
                      href={`/products/${product.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl"
                      style={{ backgroundColor: product.tint }}
                    >
                      <ProductImage product={product} colorName={line.color} sizes="96px" />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{product.name}</p>
                          <p className="mt-0.5 text-sm text-stone">
                            {line.color} · {line.size}
                          </p>
                        </div>
                        <p className="whitespace-nowrap font-medium">{formatPrice(product.price * line.quantity)}</p>
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-3">
                        <QuantityStepper compact value={line.quantity} onChange={(q) => updateQuantity(key, q)} />
                        <button
                          type="button"
                          onClick={() => removeLine(key)}
                          className="flex items-center gap-1.5 text-sm text-stone transition hover:text-accent"
                        >
                          <TrashIcon width={16} height={16} />
                          Odebrat
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="space-y-4 border-t border-line bg-paper px-6 py-5">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-stone">Mezisoučet</dt>
                  <dd>{formatPrice(totals.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone">Doprava</dt>
                  <dd>{totals.shipping === 0 ? "Zdarma" : formatPrice(totals.shipping)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                  <dt>Celkem</dt>
                  <dd>{formatPrice(totals.total)}</dd>
                </div>
              </dl>
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className={`${buttonClasses("primary", "lg")} w-full`}
              >
                Přejít do košíku
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
