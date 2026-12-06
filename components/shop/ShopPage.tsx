import Link from "next/link";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { CATEGORIES, filterByCategory, type Category } from "@/lib/catalog";
import { getProducts } from "@/lib/catalog-data";

interface ShopPageProps {
  category?: Category;
}

export async function ShopPage({ category }: ShopPageProps) {
  const all = await getProducts();
  const products = category ? filterByCategory(all, category.id) : all;

  return (
    <>
      <section className="border-b border-line bg-sand/50">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
          <p className="animate-fade-up text-xs font-semibold uppercase tracking-[0.22em] text-accent">Kolekce zima 2026</p>
          <h1 className="animate-fade-up mt-3 font-display text-5xl tracking-tight sm:text-6xl" style={{ animationDelay: "80ms" }}>
            {category ? category.name : "Celá kolekce"}
          </h1>
          <p className="animate-fade-up mt-4 max-w-xl text-lg text-stone" style={{ animationDelay: "160ms" }}>
            {category ? category.description : "Kousky, které se skvěle kombinují mezi sebou i s tím, co už doma máte."}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <nav className="-mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0" aria-label="Kategorie">
          <CategoryChip href="/products" active={!category}>
            Vše
          </CategoryChip>
          {CATEGORIES.map((item) => (
            <CategoryChip key={item.id} href={`/kategorie/${item.id}`} active={category?.id === item.id}>
              {item.name}
            </CategoryChip>
          ))}
        </nav>

        <ShopBrowser key={category?.id ?? "all"} products={products} />
      </div>
    </>
  );
}

function CategoryChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`whitespace-nowrap rounded-full border px-5 py-2 text-sm font-medium transition ${
        active ? "border-ink bg-ink text-ivory" : "border-line bg-paper hover:border-ink"
      }`}
    >
      {children}
    </Link>
  );
}
