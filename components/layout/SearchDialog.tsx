"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRightIcon, CloseIcon, SearchIcon } from "@/components/ui/icons";
import { ProductImage } from "@/components/ui/ProductImage";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { CATEGORIES, getCategory, type Product } from "@/lib/catalog";
import { formatPrice, plural } from "@/lib/format";
import { normalizeText, searchProducts } from "@/lib/search";

const POPULAR = ["Bunda", "Černá", "Bavlna", "Vlna", "Len"];

// Zvýrazní hledaná slova v názvu. Pokud se po odstranění diakritiky změní délka textu, vrací se text beze změny.
function Highlight({ text, query }: { text: string; query: string }) {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  const plain = normalizeText(text);
  if (words.length === 0 || plain.length !== text.length) return <>{text}</>;

  const marked = new Array<boolean>(text.length).fill(false);
  for (const word of words) {
    let from = plain.indexOf(word);
    while (from !== -1) {
      for (let i = from; i < from + word.length; i++) marked[i] = true;
      from = plain.indexOf(word, from + word.length);
    }
  }

  const parts: { value: string; on: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.on === marked[i]) last.value += text[i];
    else parts.push({ value: text[i], on: marked[i] });
  }

  return (
    <>
      {parts.map((part, index) =>
        part.on ? (
          <mark key={index} className="rounded-sm bg-accent/15 text-inherit">
            {part.value}
          </mark>
        ) : (
          <span key={index}>{part.value}</span>
        ),
      )}
    </>
  );
}

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { products } = useCatalog();
  const results = useMemo(() => searchProducts(products, query), [products, query]);
  const hasQuery = query.trim().length > 0;
  const activeIndex = Math.min(active, Math.max(0, results.length - 1));

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    inputRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  function openProduct(product: Product) {
    onClose();
    router.push(`/products/${product.slug}`);
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((activeIndex + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((activeIndex - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      openProduct(results[activeIndex]);
    }
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Hledání produktů">
      <button
        type="button"
        aria-label="Zavřít hledání"
        onClick={onClose}
        className="animate-fade-in absolute inset-0 bg-night/55 backdrop-blur-sm"
      />

      <div className="animate-fade-up relative mx-auto mt-4 w-[calc(100%-1.5rem)] max-w-2xl overflow-hidden rounded-3xl border border-line bg-ivory shadow-2xl sm:mt-16 lg:mt-24">
        <div className="p-3 sm:p-4">
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper px-4 transition focus-within:border-ink focus-within:ring-4 focus-within:ring-accent/15">
            <SearchIcon className="shrink-0 text-stone" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Hledat trička, bundy, barvy…"
              aria-label="Hledaný výraz"
              autoComplete="off"
              enterKeyHint="search"
              className="input-bare min-w-0 flex-1 bg-transparent py-4 text-base outline-none placeholder:text-stone sm:text-lg"
            />
            {hasQuery ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Smazat hledaný výraz"
                className="grid size-8 shrink-0 place-items-center rounded-full text-stone transition hover:bg-sand hover:text-ink"
              >
                <CloseIcon width={16} height={16} />
              </button>
            ) : (
              <kbd className="hidden shrink-0 rounded-md border border-line px-1.5 py-0.5 text-[11px] font-medium text-stone sm:block">Esc</kbd>
            )}
          </div>
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-3 pb-3 sm:px-4 sm:pb-4">
          {!hasQuery && (
            <div className="space-y-6 px-1 pb-2 pt-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone">Oblíbená hledání</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {POPULAR.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        setActive(0);
                        inputRef.current?.focus();
                      }}
                      className="rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium transition hover:border-ink"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone">Kategorie</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {CATEGORIES.map((category) => (
                    <Link
                      key={category.id}
                      href={`/kategorie/${category.id}`}
                      onClick={onClose}
                      className="rounded-full bg-sand px-4 py-2 text-sm font-medium transition hover:bg-ink hover:text-ivory"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {hasQuery && results.length === 0 && (
            <div className="px-4 py-10 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-sand text-stone">
                <SearchIcon />
              </span>
              <p className="mt-4 font-medium">Nic jsme nenašli</p>
              <p className="mt-1 text-sm text-stone">Pro „{query.trim()}“ není žádný výsledek. Zkuste jiné slovo, kategorii nebo barvu.</p>
            </div>
          )}

          {results.length > 0 && (
            <div role="listbox" aria-label="Výsledky hledání">
              <p className="px-2 pb-2 pt-1 text-sm text-stone" aria-live="polite">
                {results.length} {plural(results.length, "výsledek", "výsledky", "výsledků")}
              </p>
              <ul className="space-y-1">
                {results.map((product, index) => (
                  <li key={product.id} role="option" aria-selected={index === activeIndex}>
                    <Link
                      href={`/products/${product.slug}`}
                      onClick={onClose}
                      onMouseMove={() => setActive(index)}
                      className={`group flex items-center gap-4 rounded-2xl p-2.5 transition ${index === activeIndex ? "bg-sand" : ""}`}
                    >
                      <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl" style={{ backgroundColor: product.tint }}>
                        <ProductImage product={product} sizes="64px" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-medium uppercase tracking-wider text-stone">{getCategory(product.category)?.name}</span>
                        <span className="mt-0.5 block truncate font-medium">
                          <Highlight text={product.name} query={query} />
                        </span>
                        <span className="mt-1 flex items-center gap-1.5">
                          {product.colors.map((color) => (
                            <span key={color.name} title={color.name} className="size-3.5 rounded-full border border-black/15" style={{ backgroundColor: color.hex }} />
                          ))}
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="block font-semibold">{formatPrice(product.price)}</span>
                        {product.compareAtPrice && <span className="block text-xs text-stone line-through">{formatPrice(product.compareAtPrice)}</span>}
                      </span>
                      <ArrowRightIcon width={16} height={16} className={`hidden shrink-0 text-stone transition sm:block ${index === activeIndex ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"}`} />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="hidden px-2 pt-3 text-xs text-stone sm:block">
                <kbd className="rounded border border-line px-1">↑</kbd> <kbd className="rounded border border-line px-1">↓</kbd> vybrat ·{" "}
                <kbd className="rounded border border-line px-1">Enter</kbd> otevřít · <kbd className="rounded border border-line px-1">Esc</kbd> zavřít
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
