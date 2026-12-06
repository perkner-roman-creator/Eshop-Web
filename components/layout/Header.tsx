"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { SearchDialog } from "@/components/layout/SearchDialog";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon } from "@/components/ui/icons";
import { setCartOpen, useCart } from "@/lib/cart-store";
import { useFavorites } from "@/lib/favorites-store";
import { NAV_LINKS, SITE } from "@/lib/site";
import { formatPrice } from "@/lib/format";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const { lines } = useCart();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const favorites = useFavorites().length;

  return (
    <>
      <div className="bg-night px-4 py-2 text-center text-xs tracking-wide text-cream/90">
        Doprava zdarma od {formatPrice(SITE.freeShippingThreshold)} · Vrácení zboží do {SITE.returnDays} dní
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-ivory/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-5 sm:gap-4 sm:px-8 lg:h-20">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="-ml-2 grid size-10 place-items-center rounded-full transition hover:bg-sand lg:hidden"
            aria-label={menuOpen ? "Zavřít menu" : "Otevřít menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>

          <Link href="/" className="font-display text-2xl tracking-tight lg:text-[1.7rem]" onClick={() => setMenuOpen(false)}>
            Fashion<span className="italic text-accent">Hub</span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Hlavní navigace">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group relative py-2 text-sm font-medium text-ink/80 transition hover:text-ink"
              >
                {link.label}
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-ink transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>

          <div className="-mr-2 flex items-center">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="grid size-11 place-items-center rounded-full transition hover:bg-sand"
              aria-label="Hledat produkty"
            >
              <SearchIcon width={21} height={21} />
            </button>

            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            <Link
              href="/oblibene"
              className="relative grid size-11 place-items-center rounded-full transition hover:bg-sand"
              aria-label={`Oblíbené produkty, počet: ${favorites}`}
            >
              <HeartIcon width={21} height={21} />
              {favorites > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                  {favorites}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative grid size-11 place-items-center rounded-full transition hover:bg-sand"
              aria-label={`Otevřít košík, počet kusů: ${count}`}
            >
              <BagIcon width={22} height={22} />
              {count > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="animate-fade-in border-t border-line bg-ivory px-5 py-4 lg:hidden" aria-label="Mobilní navigace">
            <ul className="space-y-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-xl px-3 py-3 font-display text-lg transition hover:bg-sand"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="flex items-center justify-between rounded-xl px-3 py-1 sm:hidden">
                <span className="text-sm text-stone">Vzhled</span>
                <ThemeToggle />
              </li>
            </ul>
          </nav>
        )}
      </header>

      <SearchDialog open={searchOpen} onClose={closeSearch} />
    </>
  );
}
