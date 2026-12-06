import Link from "next/link";
import { FavoriteButton } from "@/components/shop/FavoriteButton";
import { ProductImage } from "@/components/ui/ProductImage";
import { getCategory, getDiscountPercent, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

const badgeStyles: Record<NonNullable<Product["badge"]>, string> = {
  Novinka: "bg-night text-cream",
  Výprodej: "bg-accent text-white",
  Bestseller: "bg-paper text-ink",
};

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const discount = getDiscountPercent(product);
  const category = getCategory(product.category);

  return (
    <article className="group relative">
      <Link href={`/products/${product.slug}`} className="block">
        <div
          className="relative aspect-4/5 overflow-hidden rounded-2xl transition-shadow duration-500 group-hover:shadow-xl group-hover:shadow-black/10"
          style={{ backgroundColor: product.tint }}
        >
          <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105">
            <ProductImage
              product={product}
              priority={priority}
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            />
          </div>

          {product.badge && (
            <span
              className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${badgeStyles[product.badge]}`}
            >
              {product.badge === "Výprodej" && discount > 0 ? `−${discount} %` : product.badge}
            </span>
          )}

          <span className="absolute inset-x-4 bottom-4 translate-y-3 rounded-full bg-paper/90 py-2.5 text-center text-sm font-medium opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
            Zobrazit detail
          </span>
        </div>

        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-stone">{category?.name}</p>
            <h3 className="mt-1 font-medium leading-snug">{product.name}</h3>
          </div>
          <div className="whitespace-nowrap text-right">
            <p className="font-medium">{formatPrice(product.price)}</p>
            {product.compareAtPrice && (
              <p className="text-sm text-stone line-through">{formatPrice(product.compareAtPrice)}</p>
            )}
          </div>
        </div>

        <ul className="mt-3 flex items-center gap-1.5" aria-label="Dostupné barvy">
          {product.colors.map((color) => (
            <li
              key={color.name}
              title={color.name}
              className="size-4 rounded-full border border-black/15"
              style={{ backgroundColor: color.hex }}
            />
          ))}
        </ul>
      </Link>

      <FavoriteButton productId={product.id} productName={product.name} className="absolute right-3 top-3" />
    </article>
  );
}
