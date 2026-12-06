"use client";

import { HeartIcon } from "@/components/ui/icons";
import { toggleFavorite, useFavorites } from "@/lib/favorites-store";

interface FavoriteButtonProps {
  productId: string;
  productName: string;
  className?: string;
}

export function FavoriteButton({ productId, productName, className = "" }: FavoriteButtonProps) {
  const active = useFavorites().includes(productId);

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(productId)}
      aria-pressed={active}
      aria-label={active ? `Odebrat ${productName} z oblíbených` : `Přidat ${productName} do oblíbených`}
      className={`grid size-10 place-items-center rounded-full bg-paper/90 shadow-sm backdrop-blur transition hover:scale-110 ${
        active ? "text-accent" : "text-ink"
      } ${className}`}
    >
      <HeartIcon filled={active} width={20} height={20} />
    </button>
  );
}
