import type { Metadata } from "next";
import { FavoritesView } from "@/components/shop/FavoritesView";

export const metadata: Metadata = { title: "Oblíbené produkty" };

export default function FavoritesPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
      <h1 className="mb-10 font-display text-5xl tracking-tight">Oblíbené</h1>
      <FavoritesView />
    </div>
  );
}
