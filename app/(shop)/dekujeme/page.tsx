import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ClearCart } from "@/components/checkout/ClearCart";
import { CheckIcon } from "@/components/ui/icons";
import { confirmCardPayment } from "@/lib/order-flow";
import { prisma } from "@/lib/prisma";
import { buttonClasses } from "@/lib/ui";

export const metadata: Metadata = { title: "Děkujeme za objednávku", robots: { index: false } };

export default function ThankYouPage({ searchParams }: PageProps<"/dekujeme">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-xl px-5 py-32" aria-hidden="true" />}>
      <ThankYou searchParams={searchParams} />
    </Suspense>
  );
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function ThankYou({ searchParams }: Pick<PageProps<"/dekujeme">, "searchParams">) {
  const params = await searchParams;
  const value = first(params.objednavka);
  const sessionId = first(params.session_id);
  const orderNumber = value && /^FH-\d{8}-\d{5}$/.test(value) ? value : null;

  if (sessionId && /^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
    await confirmCardPayment(sessionId).catch((error) => console.error("Ověření platby selhalo:", error));
  }

  const order = orderNumber
    ? await prisma.order.findUnique({ where: { orderNumber }, select: { paymentMethod: true, paymentStatus: true, status: true } })
    : null;

  const cardPending = order?.paymentMethod === "CARD" && order.paymentStatus !== "PAID";
  const message = !order
    ? "Vaši objednávku jsme přijali."
    : order.paymentMethod === "CARD"
      ? order.paymentStatus === "PAID"
        ? "Platbu kartou jsme přijali a objednávku zpracováváme."
        : "Platbu zatím nemáme potvrzenou. Jakmile ji banka potvrdí, objednávku zpracujeme."
      : "Platba proběhne při převzetí zásilky (dobírka).";

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-24 text-center sm:py-32">
      {!cardPending && <ClearCart />}
      <span className="grid size-16 place-items-center rounded-full bg-emerald-600 text-white">
        <CheckIcon width={30} height={30} />
      </span>
      <h1 className="mt-8 font-display text-5xl tracking-tight">Děkujeme!</h1>
      <p className="mt-4 text-lg text-stone">{message}</p>

      {orderNumber && (
        <p className="mt-6 rounded-2xl bg-sand px-6 py-4">
          Číslo objednávky: <strong className="font-semibold">{orderNumber}</strong>
        </p>
      )}

      <p className="mt-6 text-sm leading-relaxed text-stone">
        Potvrzení vám pošleme e-mailem. Pokud ho do několika minut nenajdete, zkontrolujte složku se spamem a číslo objednávky si
        poznamenejte.
      </p>

      <Link href="/products" className={`${buttonClasses("primary", "lg")} mt-10`}>
        Pokračovat v nákupu
      </Link>
    </div>
  );
}
