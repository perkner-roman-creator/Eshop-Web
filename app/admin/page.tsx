import Link from "next/link";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { LOW_STOCK_THRESHOLD } from "@/lib/catalog";
import { getProductsFresh } from "@/lib/catalog-data";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";

const DAY_MS = 24 * 60 * 60 * 1000;

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * DAY_MS);
}

export const instant = false;

export default async function AdminDashboard() {
  await connection();
  await requireAdmin();

  const since = daysAgo(30);
  const [newOrders, unpaidCard, pendingReviews, subscribers, revenue, products, recent] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { paymentMethod: "CARD", paymentStatus: "UNPAID", status: { not: "CANCELLED" } } }),
    prisma.review.count({ where: { approved: false } }),
    prisma.subscriber.count({ where: { unsubscribedAt: null } }),
    prisma.order.aggregate({ where: { createdAt: { gte: since }, status: { not: "CANCELLED" } }, _sum: { total: true }, _count: { _all: true } }),
    getProductsFresh(),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  const lowStock = products.flatMap((product) =>
    product.sizes
      .filter((size) => (product.stock?.[size] ?? 0) <= LOW_STOCK_THRESHOLD)
      .map((size) => ({ product, size, qty: product.stock?.[size] ?? 0 })),
  );

  const cards = [
    { label: "Nové objednávky", value: newOrders, href: "/admin/objednavky?stav=PENDING" },
    { label: "Nezaplacené kartou", value: unpaidCard, href: "/admin/objednavky" },
    { label: "Recenze ke schválení", value: pendingReviews, href: "/admin/recenze" },
    { label: "Odběratelé newsletteru", value: subscribers, href: "/admin/odberatele" },
  ];

  return (
    <div className="space-y-10">
      <h1 className="font-display text-4xl tracking-tight">Přehled</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="rounded-2xl border border-line bg-paper p-5 transition hover:border-ink">
            <p className="text-3xl font-semibold">{card.value}</p>
            <p className="mt-1 text-sm text-stone">{card.label}</p>
          </Link>
        ))}
      </div>

      <section className="rounded-2xl border border-line bg-paper p-6">
        <h2 className="font-display text-2xl">Posledních 30 dní</h2>
        <p className="mt-3 text-stone">
          {revenue._count._all} objednávek, tržby {formatPrice(revenue._sum.total ?? 0)} (bez zrušených).
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-paper p-6">
          <h2 className="font-display text-2xl">Poslední objednávky</h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-stone">Zatím žádné objednávky.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line text-sm">
              {recent.map((order) => (
                <li key={order.id} className="flex justify-between gap-4 py-3">
                  <Link href={`/admin/objednavky/${order.id}`} className="underline-offset-4 hover:underline">{order.orderNumber}</Link>
                  <span className="text-stone">{formatPrice(order.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-paper p-6">
          <h2 className="font-display text-2xl">Docházející sklad</h2>
          {lowStock.length === 0 ? (
            <p className="mt-3 text-stone">Všechno je dostatečně skladem.</p>
          ) : (
            <ul className="mt-4 max-h-72 divide-y divide-line overflow-auto text-sm">
              {lowStock.map(({ product, size, qty }) => (
                <li key={`${product.id}-${size}`} className="flex justify-between gap-4 py-2.5">
                  <Link href={`/admin/produkty/${product.id}`} className="underline-offset-4 hover:underline">{product.name} · {size}</Link>
                  <span className={qty === 0 ? "text-accent" : "text-stone"}>{qty === 0 ? "vyprodáno" : `${qty} ks`}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
