import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartView";

export const metadata: Metadata = { title: "Nákupní košík" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
      <h1 className="mb-10 font-display text-5xl tracking-tight">Nákupní košík</h1>
      <CartView />
    </div>
  );
}
