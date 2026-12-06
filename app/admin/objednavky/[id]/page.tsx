import Link from "next/link";
import { notFound } from "next/navigation";
import { markOrderPaidManually } from "@/app/admin/actions";
import { OrderUpdateForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/admin-auth";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";

const dateFormatter = new Intl.DateTimeFormat("cs-CZ", { dateStyle: "long", timeStyle: "short" });

export const instant = false;

export default async function OrderDetailPage({ params }: PageProps<"/admin/objednavky/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/objednavky" className="text-sm text-stone underline-offset-4 hover:text-ink hover:underline">← Všechny objednávky</Link>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Objednávka {order.orderNumber}</h1>
        <p className="mt-1 text-stone">{dateFormatter.format(order.createdAt)}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-paper p-6">
            <h2 className="font-display text-2xl">Položky</h2>
            <ul className="mt-4 divide-y divide-line text-sm">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 py-3">
                  <span>
                    {item.productName}
                    <span className="block text-stone">{item.color} · {item.size} · {item.quantity} ks</span>
                  </span>
                  <span className="whitespace-nowrap">{formatPrice(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-stone">Mezisoučet</dt><dd>{formatPrice(order.subtotal)}</dd></div>
              {order.discountAmount > 0 && <div className="flex justify-between"><dt className="text-stone">Sleva ({order.discountCode})</dt><dd>−{formatPrice(order.discountAmount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-stone">Doprava a platba</dt><dd>{formatPrice(order.shippingCost)}</dd></div>
              <div className="flex justify-between text-base font-semibold"><dt>Celkem</dt><dd>{formatPrice(order.total)}</dd></div>
            </dl>
          </section>

          <section className="grid gap-6 rounded-2xl border border-line bg-paper p-6 sm:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl">Zákazník</h2>
              <p className="mt-3 text-sm leading-relaxed">
                {order.firstName} {order.lastName}<br />
                {order.street}<br />
                {order.postalCode} {order.city}<br />
                <a href={`mailto:${order.email}`} className="underline underline-offset-4">{order.email}</a><br />
                {order.phone}
              </p>
              {order.note && <p className="mt-3 rounded-xl bg-sand p-3 text-sm">Poznámka: {order.note}</p>}
            </div>
            <div>
              <h2 className="font-display text-2xl">Doprava a platba</h2>
              <p className="mt-3 text-sm leading-relaxed">
                {order.shippingMethod}<br />
                {order.pickupPoint && <>Výdejní místo: {order.pickupPoint}<br /></>}
                Platba: {order.paymentMethod === "CARD" ? "kartou" : "dobírka"} – {order.paymentStatus === "PAID" ? "zaplaceno" : "nezaplaceno"}
              </p>
              {order.paymentStatus !== "PAID" && (
                <form action={markOrderPaidManually} className="mt-3">
                  <input type="hidden" name="id" value={order.id} />
                  <button type="submit" className="text-sm underline underline-offset-4 hover:text-accent">Označit jako zaplaceno</button>
                </form>
              )}
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-paper p-6">
          <h2 className="mb-4 font-display text-2xl">Zpracování</h2>
          <OrderUpdateForm id={order.id} status={order.status} trackingNumber={order.trackingNumber ?? ""} />
          <p className="mt-4 text-xs text-stone">Zrušení objednávky vrátí zboží na sklad a uvolní použití slevového kódu.</p>
        </aside>
      </div>
    </div>
  );
}
