import { cacheLife, cacheTag } from "next/cache";
import { BASE_PRODUCTS, type Badge, type Product } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";

export const CATALOG_TAG = "catalog";

type ProductRow = Awaited<ReturnType<typeof prisma.product.findMany>>[number];

// Počáteční sklad pro ukázkový katalog. Skutečné počty zapíše provozovatel v administraci.
const INITIAL_STOCK = 20;

function defaultStock(product: Product): Record<string, number> {
  return Object.fromEntries(product.sizes.map((size) => [size, product.soldOutSizes?.includes(size) ? 0 : INITIAL_STOCK]));
}

export function parseStock(raw: string): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).map(([size, qty]) => [size, typeof qty === "number" ? Math.max(0, Math.floor(qty)) : 0]),
    );
  } catch {
    return {};
  }
}

let seeding: Promise<void> | null = null;

async function ensureSeeded(): Promise<void> {
  seeding ??= (async () => {
    if ((await prisma.product.count()) > 0) return;
    await prisma.product.createMany({
      data: BASE_PRODUCTS.map((product) => ({
        id: product.id,
        slug: product.slug,
        name: product.name,
        category: product.category,
        price: product.price,
        compareAtPrice: product.compareAtPrice ?? null,
        badge: product.badge ?? null,
        description: product.description,
        stock: JSON.stringify(defaultStock(product)),
      })),
    });
  })().catch((error) => {
    seeding = null;
    throw error;
  });
  return seeding;
}

function merge(base: Product, row: ProductRow): Product & { active: boolean } {
  const stock = parseStock(row.stock);
  return {
    ...base,
    name: row.name,
    price: row.price,
    compareAtPrice: row.compareAtPrice ?? undefined,
    badge: (row.badge ?? undefined) as Badge | undefined,
    description: row.description,
    stock,
    soldOutSizes: base.sizes.filter((size) => (stock[size] ?? 0) <= 0),
    active: row.active,
  };
}

async function loadAll(): Promise<(Product & { active: boolean })[]> {
  await ensureSeeded();
  const rows = new Map((await prisma.product.findMany()).map((row) => [row.id, row]));
  return BASE_PRODUCTS.flatMap((base) => {
    const row = rows.get(base.id);
    return row ? [merge(base, row)] : [];
  });
}

// Veřejný katalog (jen aktivní produkty), cache se zneplatní po úpravě v administraci nebo po objednávce.
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const all = await loadAll();
  return all.filter((product) => product.active);
}

// Čerstvá data bez cache pro kontrolu skladu a cen při objednávce a pro administraci.
export async function getProductsFresh(): Promise<(Product & { active: boolean })[]> {
  return loadAll();
}
