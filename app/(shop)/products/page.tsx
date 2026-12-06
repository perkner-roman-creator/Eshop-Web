import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopPage } from "@/components/shop/ShopPage";
import { ShopPageSkeleton } from "@/components/shop/Skeletons";

export const metadata: Metadata = {
  title: "Celá kolekce",
  description: "Kompletní kolekce oblečení FashionHub: trička, mikiny, svetry, bundy, kalhoty a šaty.",
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<ShopPageSkeleton />}>
      <ShopPage />
    </Suspense>
  );
}
