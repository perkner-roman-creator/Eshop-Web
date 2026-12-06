"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FavoriteButton } from "@/components/shop/FavoriteButton";
import { RatingSummary } from "@/components/reviews/RatingSummary";
import { GarmentArt } from "@/components/ui/GarmentArt";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import {
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  CloseIcon,
  ReturnIcon,
  TruckIcon,
  ZoomIcon,
} from "@/components/ui/icons";
import { addToCart } from "@/lib/cart-store";
import { LOW_STOCK_THRESHOLD, getDiscountPercent, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { trackViewed } from "@/lib/recent-store";
import { SHIPPING_METHODS, SITE } from "@/lib/site";
import { buttonClasses } from "@/lib/ui";

const MIN_SHIPPING = Math.min(...SHIPPING_METHODS.map((method) => method.price));

export function ProductView({ product }: { product: Product }) {
  const [colorIndex, setColorIndex] = useState(0);
  const [manualSlide, setManualSlide] = useState<number | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    trackViewed(product.id);
  }, [product.id]);

  const color = product.colors[colorIndex];
  const discount = getDiscountPercent(product);
  const selectedStock = size && product.stock ? product.stock[size] : undefined;
  const lowStock = selectedStock !== undefined && selectedStock > 0 && selectedStock <= LOW_STOCK_THRESHOLD;
  // Fotografie zachycuje první barvu. U ostatních barev se automaticky ukáže náhled v dané barvě.
  const activeSlide = manualSlide ?? (colorIndex > 0 ? 1 : 0);

  function handleAdd() {
    if (!size) {
      setSizeError(true);
      return;
    }
    addToCart({ productId: product.id, color: color.name, size, quantity });
    setQuantity(1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2200);
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative aspect-4/5 overflow-hidden rounded-3xl" style={{ backgroundColor: product.tint }}>
          {activeSlide === 0 ? (
            <Image
              src={product.image}
              alt={`${product.name}, barva ${product.colors[0].name}`}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          ) : (
            <GarmentArt type={product.garment} color={color.hex} className="absolute inset-0 h-full w-full p-10 sm:p-14" />
          )}

          {product.badge && (
            <span className="absolute left-5 top-5 rounded-full bg-paper px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink">
              {product.badge}
            </span>
          )}

          <FavoriteButton productId={product.id} productName={product.name} className="absolute right-5 top-5" />

          {activeSlide === 0 && (
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="absolute bottom-5 right-5 flex items-center gap-2 rounded-full bg-paper/90 px-4 py-2.5 text-sm font-medium text-ink shadow-sm backdrop-blur transition hover:bg-paper"
            >
              <ZoomIcon width={18} height={18} /> Zvětšit
            </button>
          )}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setManualSlide(0)}
            aria-label="Zobrazit fotografii"
            aria-pressed={activeSlide === 0}
            className={`relative h-20 w-16 overflow-hidden rounded-xl border-2 transition ${
              activeSlide === 0 ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"
            }`}
            style={{ backgroundColor: product.tint }}
          >
            <Image src={product.image} alt="" fill sizes="64px" className="object-cover" />
          </button>
          <button
            type="button"
            onClick={() => setManualSlide(1)}
            aria-label={`Zobrazit náhled barvy ${color.name}`}
            aria-pressed={activeSlide === 1}
            className={`relative h-20 w-16 overflow-hidden rounded-xl border-2 transition ${
              activeSlide === 1 ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"
            }`}
            style={{ backgroundColor: product.tint }}
          >
            <GarmentArt type={product.garment} color={color.hex} className="h-full w-full p-1" />
          </button>
          {activeSlide === 1 && colorIndex > 0 && (
            <p className="text-xs text-stone">Ilustrační náhled. Fotografie zachycuje barvu {product.colors[0].name}.</p>
          )}
        </div>
      </div>

      <div>
        <h1 className="font-display text-4xl leading-tight tracking-tight sm:text-5xl">{product.name}</h1>

        <div className="mt-4">
          <RatingSummary slug={product.slug} />
        </div>

        <div className="mt-6 flex items-baseline gap-3">
          <p className="text-3xl font-semibold">{formatPrice(product.price)}</p>
          {product.compareAtPrice && (
            <>
              <p className="text-lg text-stone line-through">{formatPrice(product.compareAtPrice)}</p>
              <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">−{discount} %</span>
            </>
          )}
        </div>

        <p className="mt-6 leading-relaxed text-stone">{product.description}</p>

        <fieldset className="mt-8">
          <legend className="mb-3 text-sm font-medium">
            Barva: <span className="font-normal text-stone">{color.name}</span>
          </legend>
          <div className="flex flex-wrap gap-3">
            {product.colors.map((option, index) => (
              <button
                key={option.name}
                type="button"
                onClick={() => {
                  setColorIndex(index);
                  setManualSlide(null);
                }}
                aria-label={option.name}
                aria-pressed={index === colorIndex}
                title={option.name}
                className={`size-10 rounded-full border border-black/15 transition ${
                  index === colorIndex ? "ring-2 ring-ink ring-offset-2 ring-offset-ivory" : "hover:scale-110"
                }`}
                style={{ backgroundColor: option.hex }}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-8">
          <legend className="mb-3 flex w-full items-center justify-between text-sm font-medium">
            <span>
              Velikost {sizeError && <span className="font-normal text-accent">– prosím vyberte velikost</span>}
            </span>
            <Link href="/velikostni-tabulka" className="font-normal text-stone underline-offset-4 hover:text-ink hover:underline">
              Velikostní tabulka
            </Link>
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((option) => {
              const soldOut = product.soldOutSizes?.includes(option) ?? false;
              const selected = size === option;

              return (
                <button
                  key={option}
                  type="button"
                  disabled={soldOut}
                  aria-pressed={selected}
                  onClick={() => {
                    setSize(option);
                    setSizeError(false);
                  }}
                  className={`h-12 min-w-14 rounded-full border px-4 text-sm font-medium transition ${
                    selected
                      ? "border-ink bg-ink text-ivory"
                      : soldOut
                        ? "cursor-not-allowed border-line text-stone/50 line-through"
                        : "border-line bg-paper hover:border-ink"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
          {lowStock && (
            <p className="mt-3 text-sm font-medium text-accent" role="status">
              Poslední kusy: ve velikosti {size} zbývají {selectedStock} ks.
            </p>
          )}
        </fieldset>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <QuantityStepper value={quantity} onChange={setQuantity} />
          <button
            type="button"
            onClick={handleAdd}
            className={`${buttonClasses("primary", "lg")} min-w-0 flex-1 ${justAdded ? "bg-emerald-700! text-white!" : ""}`}
          >
            {justAdded ? (
              <>
                <CheckIcon /> Přidáno do košíku
              </>
            ) : (
              "Přidat do košíku"
            )}
          </button>
        </div>

        <ul className="mt-8 grid gap-3 rounded-2xl bg-sand/60 p-5 text-sm sm:grid-cols-3 sm:gap-4">
          <li className="flex items-center gap-3">
            <TruckIcon className="shrink-0 text-accent" /> Doprava zdarma od {formatPrice(SITE.freeShippingThreshold)}
          </li>
          <li className="flex items-center gap-3">
            <ReturnIcon className="shrink-0 text-accent" /> Vrácení do {SITE.returnDays} dní
          </li>
          <li className="flex items-center gap-3">
            <ClockIcon className="shrink-0 text-accent" /> Odeslání do 24 hodin
          </li>
        </ul>

        <div className="mt-8 divide-y divide-line border-y border-line">
          <Accordion title="Detaily produktu" defaultOpen>
            <ul className="list-disc space-y-1.5 pl-5">
              {product.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          </Accordion>
          <Accordion title="Materiál a péče">
            <p>{product.material}</p>
          </Accordion>
          <Accordion title="Doprava a vrácení">
            <p>
              Doprava stojí od {formatPrice(MIN_SHIPPING)}, od {formatPrice(SITE.freeShippingThreshold)} je zdarma. Zboží můžete
              vrátit do {SITE.returnDays} dní od převzetí.
            </p>
          </Accordion>
        </div>
      </div>

      {zoomOpen && <Lightbox product={product} onClose={() => setZoomOpen(false)} />}
    </div>
  );
}

function Lightbox({ product, onClose }: { product: Product; onClose: () => void }) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function track(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setOrigin({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    });
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-night/90 p-4" role="dialog" aria-modal="true" aria-label={`${product.name}, zvětšená fotografie`}>
      <button type="button" aria-label="Zavřít" onClick={onClose} className="animate-fade-in absolute inset-0 cursor-zoom-out" />

      <button
        type="button"
        onClick={onClose}
        aria-label="Zavřít zvětšenou fotografii"
        className="absolute right-4 top-4 z-10 grid size-12 place-items-center rounded-full bg-cream text-night transition hover:scale-105"
      >
        <CloseIcon />
      </button>

      <div
        className={`animate-fade-up relative aspect-2/3 h-[88vh] max-h-[900px] overflow-hidden rounded-2xl ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
        onClick={() => setZoomed((value) => !value)}
        onPointerMove={zoomed ? track : undefined}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 768px) 600px, 100vw"
          className="object-cover transition-transform duration-300"
          style={{ transform: zoomed ? "scale(2.2)" : "scale(1)", transformOrigin: `${origin.x}% ${origin.y}%` }}
        />
      </div>
      <p className="pointer-events-none absolute bottom-4 text-sm text-cream/70">
        {zoomed ? "Pohybem myši posouváte detail. Kliknutím zmenšíte." : "Kliknutím přiblížíte detail."}
      </p>
    </div>
  );
}

function Accordion({ title, defaultOpen, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  return (
    <details className="group py-5" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDownIcon className="transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="mt-4 text-sm leading-relaxed text-stone">{children}</div>
    </details>
  );
}
