import { randomInt } from "node:crypto";
import { findProduct, type Product } from "@/lib/catalog";
import { getProductsFresh, parseStock } from "@/lib/catalog-data";
import { computeTotals, type DiscountRule, type OrderTotals } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import type { OrderInput } from "@/lib/schemas";
import { getShippingMethod, type ShippingMethod } from "@/lib/site";

export interface PricedLine {
  product: Product;
  color: string;
  size: string;
  quantity: number;
}

export type PricingResult =
  | { ok: true; lines: PricedLine[]; totals: OrderTotals; discount: DiscountRule | null; shipping: ShippingMethod }
  | { ok: false; error: string };

export type DiscountLookup = { ok: true; rule: DiscountRule } | { ok: false; error: string };

export function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

export async function lookupDiscount(rawCode: string, subtotal: number): Promise<DiscountLookup> {
  const code = normalizeCode(rawCode);
  const row = code ? await prisma.discountCode.findUnique({ where: { code } }) : null;

  if (!row || !row.active) return { ok: false, error: "Tento slevový kód neexistuje nebo už není platný." };
  if (row.expiresAt && row.expiresAt.getTime() < Date.now()) return { ok: false, error: "Platnost slevového kódu vypršela." };
  if (row.usageLimit !== null && row.used >= row.usageLimit) return { ok: false, error: "Slevový kód už byl vyčerpán." };
  if (subtotal < row.minSubtotal) {
    return { ok: false, error: `Kód platí při nákupu od ${row.minSubtotal} Kč.` };
  }

  return { ok: true, rule: { code: row.code, type: row.type === "FIXED" ? "FIXED" : "PERCENT", value: row.value, minSubtotal: row.minSubtotal } };
}

// Ceny, sklad, sleva i doprava se vždy přepočítají na serveru, hodnotám od klienta se nevěří.
export async function priceOrder(input: Pick<OrderInput, "items" | "shippingId" | "paymentMethod" | "discountCode">): Promise<PricingResult> {
  const products = await getProductsFresh();
  const lines: PricedLine[] = [];
  const requested = new Map<string, number>();

  for (const item of input.items) {
    const product = findProduct(products, item.productId);
    if (!product || !products.find((p) => p.id === product.id)?.active) {
      return { ok: false, error: "Některý produkt v košíku už není v nabídce." };
    }
    if (!product.colors.some((c) => c.name === item.color)) {
      return { ok: false, error: `Barva „${item.color}“ u produktu ${product.name} není dostupná.` };
    }
    if (!product.sizes.includes(item.size)) {
      return { ok: false, error: `Velikost ${item.size} u produktu ${product.name} neexistuje.` };
    }

    const key = `${product.id}|${item.size}`;
    const total = (requested.get(key) ?? 0) + item.quantity;
    requested.set(key, total);
    const available = product.stock?.[item.size] ?? 0;
    if (total > available) {
      return {
        ok: false,
        error:
          available <= 0
            ? `Velikost ${item.size} u produktu ${product.name} není skladem.`
            : `Velikosti ${item.size} u produktu ${product.name} zbývá jen ${available} ks.`,
      };
    }
    lines.push({ product, color: item.color, size: item.size, quantity: item.quantity });
  }

  const shipping = getShippingMethod(input.shippingId);
  if (!shipping) return { ok: false, error: "Vybraný způsob dopravy není dostupný." };

  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  let discount: DiscountRule | null = null;
  if (input.discountCode) {
    const lookup = await lookupDiscount(input.discountCode, subtotal);
    if (!lookup.ok) return { ok: false, error: lookup.error };
    discount = lookup.rule;
  }

  const totals = computeTotals({ subtotal, shippingId: shipping.id, paymentMethod: input.paymentMethod, discount });
  return { ok: true, lines, totals, discount, shipping };
}

export class StockError extends Error {}

function generateOrderNumber(): string {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `FH-${date}-${randomInt(10000, 100000)}`;
}

function isDuplicate(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

export async function createOrder(input: OrderInput, pricing: Extract<PricingResult, { ok: true }>) {
  const { email, phone, firstName, lastName, street, city, postalCode, note, pickupPoint, paymentMethod } = input;
  const customer = { email, phone, firstName, lastName, street, city, postalCode, note };

  for (let attempt = 0; attempt < 3; attempt++) {
    const orderNumber = generateOrderNumber();
    try {
      return await prisma.$transaction(async (tx) => {
        // Sklad se znovu ověří a odečte uvnitř transakce, aby dvě souběžné objednávky nevyprodaly víc kusů, než je skladem.
        const needed = new Map<string, Map<string, number>>();
        for (const line of pricing.lines) {
          const bySize = needed.get(line.product.id) ?? new Map<string, number>();
          bySize.set(line.size, (bySize.get(line.size) ?? 0) + line.quantity);
          needed.set(line.product.id, bySize);
        }
        for (const [productId, bySize] of needed) {
          const row = await tx.product.findUniqueOrThrow({ where: { id: productId } });
          const stock = parseStock(row.stock);
          for (const [size, quantity] of bySize) {
            if ((stock[size] ?? 0) < quantity) throw new StockError(`Velikost ${size} u produktu ${row.name} mezitím došla.`);
            stock[size] -= quantity;
          }
          await tx.product.update({ where: { id: productId }, data: { stock: JSON.stringify(stock) } });
        }

        if (pricing.discount) {
          const code = await tx.discountCode.findUniqueOrThrow({ where: { code: pricing.discount.code } });
          if (code.usageLimit !== null && code.used >= code.usageLimit) throw new StockError("Slevový kód už byl vyčerpán.");
          await tx.discountCode.update({ where: { code: code.code }, data: { used: { increment: 1 } } });
        }

        return tx.order.create({
          data: {
            orderNumber,
            ...customer,
            paymentMethod,
            shippingMethod: pricing.shipping.label,
            carrier: pricing.shipping.carrier,
            pickupPoint: pricing.shipping.pickup ? (pickupPoint ?? null) : null,
            discountCode: pricing.discount?.code ?? null,
            discountAmount: pricing.totals.discount,
            subtotal: pricing.totals.subtotal,
            shippingCost: pricing.totals.shipping + pricing.totals.paymentFee,
            total: pricing.totals.total,
            items: {
              create: pricing.lines.map((line) => ({
                productId: line.product.id,
                productName: line.product.name,
                color: line.color,
                size: line.size,
                unitPrice: line.product.price,
                quantity: line.quantity,
              })),
            },
          },
          include: { items: true },
        });
      });
    } catch (error) {
      if (!isDuplicate(error)) throw error;
    }
  }
  throw new Error("Nepodařilo se vygenerovat unikátní číslo objednávky.");
}

// Vrátí zboží na sklad (například při zrušení objednávky) a uvolní použití slevového kódu.
export async function restoreStock(orderId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
    const byProduct = new Map<string, Map<string, number>>();
    for (const item of order.items) {
      const bySize = byProduct.get(item.productId) ?? new Map<string, number>();
      bySize.set(item.size, (bySize.get(item.size) ?? 0) + item.quantity);
      byProduct.set(item.productId, bySize);
    }
    for (const [productId, bySize] of byProduct) {
      const row = await tx.product.findUnique({ where: { id: productId } });
      if (!row) continue;
      const stock = parseStock(row.stock);
      for (const [size, quantity] of bySize) stock[size] = (stock[size] ?? 0) + quantity;
      await tx.product.update({ where: { id: productId }, data: { stock: JSON.stringify(stock) } });
    }
    if (order.discountCode) {
      await tx.discountCode.updateMany({ where: { code: order.discountCode, used: { gt: 0 } }, data: { used: { decrement: 1 } } });
    }
  });
}
