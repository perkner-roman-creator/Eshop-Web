import { deleteDiscount, toggleDiscount } from "@/app/admin/actions";
import { DiscountCreateForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const dateFormatter = new Intl.DateTimeFormat("cs-CZ", { dateStyle: "medium" });

export default async function AdminDiscountsPage() {
  await requireAdmin();
  const codes = await prisma.discountCode.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-8">
      <h1 className="font-display text-4xl tracking-tight">Slevové kódy</h1>

      <section className="max-w-3xl rounded-2xl border border-line bg-paper p-6">
        <h2 className="mb-4 font-display text-2xl">Nový kód</h2>
        <DiscountCreateForm />
      </section>

      {codes.length === 0 ? (
        <p className="text-stone">Zatím žádné kódy.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line text-stone">
              <tr>
                <th className="p-4 font-medium">Kód</th>
                <th className="p-4 font-medium">Sleva</th>
                <th className="p-4 font-medium">Min. nákup</th>
                <th className="p-4 font-medium">Použito</th>
                <th className="p-4 font-medium">Platí do</th>
                <th className="p-4 font-medium">Stav</th>
                <th className="p-4 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {codes.map((code) => (
                <tr key={code.code}>
                  <td className="p-4 font-medium">{code.code}</td>
                  <td className="p-4">{code.type === "PERCENT" ? `${code.value} %` : `${code.value} Kč`}</td>
                  <td className="p-4 text-stone">{code.minSubtotal} Kč</td>
                  <td className="p-4 text-stone">{code.used}{code.usageLimit ? ` / ${code.usageLimit}` : ""}</td>
                  <td className="p-4 text-stone">{code.expiresAt ? dateFormatter.format(code.expiresAt) : "bez omezení"}</td>
                  <td className="p-4">{code.active ? "Aktivní" : "Vypnutý"}</td>
                  <td className="flex justify-end gap-4 p-4">
                    <form action={toggleDiscount}>
                      <input type="hidden" name="code" value={code.code} />
                      <button type="submit" className="underline underline-offset-4 hover:text-accent">{code.active ? "Vypnout" : "Zapnout"}</button>
                    </form>
                    <form action={deleteDiscount}>
                      <input type="hidden" name="code" value={code.code} />
                      <button type="submit" className="text-accent underline underline-offset-4">Smazat</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
