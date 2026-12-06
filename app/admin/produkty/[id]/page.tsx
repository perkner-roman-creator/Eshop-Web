import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductEditForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/admin-auth";
import { findProduct } from "@/lib/catalog";
import { getProductsFresh } from "@/lib/catalog-data";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function AdminProductPage({ params }: PageProps<"/admin/produkty/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const product = findProduct(await getProductsFresh(), id);
  const row = product ? await prisma.product.findUnique({ where: { id }, select: { active: true } }) : null;
  if (!product || !row) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link href="/admin/produkty" className="text-sm text-stone underline-offset-4 hover:text-ink hover:underline">← Všechny produkty</Link>
        <h1 className="mt-2 font-display text-4xl tracking-tight">{product.name}</h1>
      </div>
      <div className="rounded-2xl border border-line bg-paper p-6">
        <ProductEditForm
          product={{
            id: product.id,
            name: product.name,
            description: product.description,
            price: product.price,
            compareAtPrice: product.compareAtPrice ?? null,
            badge: product.badge ?? null,
            active: row.active,
            sizes: product.sizes,
            stock: product.stock ?? {},
          }}
        />
      </div>
    </div>
  );
}
