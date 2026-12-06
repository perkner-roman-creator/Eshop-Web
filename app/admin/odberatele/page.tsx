import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const dateFormatter = new Intl.DateTimeFormat("cs-CZ", { dateStyle: "medium" });

export default async function AdminSubscribersPage() {
  await requireAdmin();
  const subscribers = await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
  const active = subscribers.filter((s) => !s.unsubscribedAt).length;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl tracking-tight">Odběratelé newsletteru</h1>
      <p className="text-stone">Aktivních odběratelů: {active}. Odhlášení zůstávají v seznamu označená, aby se jim nepsalo.</p>

      {subscribers.length === 0 ? (
        <p className="text-stone">Zatím žádní odběratelé.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-line text-stone">
              <tr>
                <th className="p-4 font-medium">E-mail</th>
                <th className="p-4 font-medium">Přihlášen</th>
                <th className="p-4 font-medium">Stav</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {subscribers.map((subscriber) => (
                <tr key={subscriber.id}>
                  <td className="p-4">{subscriber.email}</td>
                  <td className="p-4 text-stone">{dateFormatter.format(subscriber.createdAt)}</td>
                  <td className="p-4 text-stone">{subscriber.unsubscribedAt ? "Odhlášen" : "Aktivní"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
