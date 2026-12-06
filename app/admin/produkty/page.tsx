import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { getCategory, totalStock } from "@/lib/catalog";
import { getProductsFresh } from "@/lib/catalog-data";
import { formatPrice } from "@/lib/format";

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = await getProductsFresh();

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl tracking-tight">Produkty a sklad</h1>
      <p className="max-w-2xl text-sm text-stone">
        Upravit lze název, popis, ceny, štítek, viditelnost a sklad. Fotografie, barvy a velikosti se mění v kódu (soubor lib/catalog.ts).
      </p>

      <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-stone">
            <tr>
              <th className="p-4 font-medium">Produkt</th>
              <th className="p-4 font-medium">Kategorie</th>
              <th className="p-4 font-medium">Cena</th>
              <th className="p-4 font-medium">Sklad</th>
              <th className="p-4 font-medium">Stav</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="p-4"><Link href={`/admin/produkty/${product.id}`} className="font-medium underline-offset-4 hover:underline">{product.name}</Link></td>
                <td className="p-4 text-stone">{getCategory(product.category)?.name}</td>
                <td className="p-4">{formatPrice(product.price)}</td>
                <td className="p-4">{totalStock(product)} ks</td>
                <td className="p-4 text-stone">{product.active ? "Zobrazuje se" : "Skryto"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
