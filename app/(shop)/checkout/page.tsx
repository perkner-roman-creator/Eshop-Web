import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CheckoutView } from "@/components/checkout/CheckoutView";
import { isCardPaymentEnabled } from "@/lib/payments-config";

export const metadata: Metadata = { title: "Pokladna", robots: { index: false } };

export default function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
      <h1 className="mb-10 font-display text-5xl tracking-tight">Pokladna</h1>
      <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
        <Checkout searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Checkout({ searchParams }: Pick<PageProps<"/checkout">, "searchParams">) {
  await connection();
  const params = await searchParams;
  return <CheckoutView cardEnabled={isCardPaymentEnabled()} paymentCancelled={params.platba === "zrusena"} />;
}
