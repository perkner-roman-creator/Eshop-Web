import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Nová",
  SHIPPED: "Odeslaná",
  DELIVERED: "Doručená",
  CANCELLED: "Zrušená",
};

const dateFormatter = new Intl.DateTimeFormat("cs-CZ", { dateStyle: "short", timeStyle: "short" });

export const instant = false;

export default async function OrdersPage({ searchParams }: PageProps<"/admin/objednavky">) {
  await requireAdmin();

  const raw = (await searchParams).stav;
  const status = Array.isArray(raw) ? raw[0] : raw;
  const filter = status && status in STATUS_LABELS ? status : undefined;

  const orders = await prisma.order.findMany({
    where: filter ? { status: filter } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl tracking-tight">Objednávky</h1>

      <nav aria-label="Filtr stavu" className="flex flex-wrap gap-2 text-sm">
        <Link href="/admin/objednavky" className={`rounded-full border px-4 py-1.5 ${!filter ? "border-ink bg-ink text-ivory" : "border-line"}`}>Vše</Link>
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <Link key={value} href={`/admin/objednavky?stav=${value}`} className={`rounded-full border px-4 py-1.5 ${filter === value ? "border-ink bg-ink text-ivory" : "border-line"}`}>
            {label}
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <p className="text-stone">Žádné objednávky.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line text-stone">
              <tr>
                <th className="p-4 font-medium">Číslo</th>
                <th className="p-4 font-medium">Datum</th>
                <th className="p-4 font-medium">Zákazník</th>
                <th className="p-4 font-medium">Stav</th>
                <th className="p-4 font-medium">Platba</th>
                <th className="p-4 text-right font-medium">Celkem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="p-4"><Link href={`/admin/objednavky/${order.id}`} className="font-medium underline-offset-4 hover:underline">{order.orderNumber}</Link></td>
                  <td className="p-4 text-stone">{dateFormatter.format(order.createdAt)}</td>
                  <td className="p-4">{order.firstName} {order.lastName}</td>
                  <td className="p-4">{STATUS_LABELS[order.status] ?? order.status}</td>
                  <td className="p-4 text-stone">{order.paymentMethod === "CARD" ? "Karta" : "Dobírka"} · {order.paymentStatus === "PAID" ? "zaplaceno" : "nezaplaceno"}</td>
                  <td className="p-4 text-right font-medium">{formatPrice(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
