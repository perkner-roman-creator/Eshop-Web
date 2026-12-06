"use server";

import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminSession, destroyAdminSession, isAdminConfigured, requireAdmin, verifyPassword } from "@/lib/admin-auth";
import { BASE_PRODUCTS } from "@/lib/catalog";
import { CATALOG_TAG } from "@/lib/catalog-data";
import { sendShippedEmail } from "@/lib/email";
import { normalizeCode, restoreStock } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { isRateLimited } from "@/lib/rate-limit";

export interface FormState {
  error?: string;
  ok?: string;
}

// ---- Přihlášení ----

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isAdminConfigured()) return { error: "Administrace není zapnutá. Nastavte ADMIN_PASSWORD (alespoň 8 znaků)." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (isRateLimited(`admin-login:${ip}`, 5)) return { error: "Příliš mnoho pokusů. Zkuste to za minutu." };

  if (!verifyPassword(String(formData.get("password") ?? ""))) return { error: "Nesprávné heslo." };

  await createAdminSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/prihlaseni");
}

// ---- Objednávky ----

const STATUSES = ["PENDING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

const orderUpdateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(STATUSES),
  trackingNumber: z.string().trim().max(60).optional(),
});

export async function updateOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = orderUpdateSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    trackingNumber: String(formData.get("trackingNumber") ?? "") || undefined,
  });
  if (!parsed.success) return { error: "Neplatné údaje." };

  const { id, status, trackingNumber } = parsed.data;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) return { error: "Objednávka neexistuje." };

  if (order.status === "CANCELLED" && status !== "CANCELLED") {
    return { error: "Zrušenou objednávku nelze obnovit. Zákazník by si musel objednat znovu." };
  }

  if (status === "CANCELLED" && order.status !== "CANCELLED") {
    await restoreStock(id);
    updateTag(CATALOG_TAG);
  }

  const updated = await prisma.order.update({
    where: { id },
    data: { status, trackingNumber: trackingNumber ?? null },
    include: { items: true },
  });

  if (status === "SHIPPED" && order.status !== "SHIPPED") {
    await sendShippedEmail(updated);
  }

  revalidatePath("/admin", "layout");
  return { ok: "Uloženo." };
}

export async function markOrderPaidManually(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  await prisma.order.updateMany({ where: { id }, data: { paymentStatus: "PAID" } });
  revalidatePath("/admin", "layout");
}

// ---- Produkty ----

const productSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().trim().min(2, "Zadejte název.").max(120),
    description: z.string().trim().min(10, "Popis je příliš krátký.").max(1200),
    price: z.coerce.number().int("Cena musí být celé číslo.").min(1).max(1_000_000),
    compareAtPrice: z.preprocess((v) => (v === "" || v === null ? undefined : v), z.coerce.number().int().min(1).max(1_000_000).optional()),
    badge: z.enum(["", "Novinka", "Bestseller", "Výprodej"]),
    active: z.boolean(),
  })
  .refine((value) => !value.compareAtPrice || value.compareAtPrice > value.price, {
    message: "Původní cena musí být vyšší než aktuální.",
    path: ["compareAtPrice"],
  });

export async function updateProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const parsed = productSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice"),
    badge: String(formData.get("badge") ?? ""),
    active: formData.get("active") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Zkontrolujte údaje." };

  const base = BASE_PRODUCTS.find((product) => product.id === parsed.data.id);
  if (!base) return { error: "Produkt neexistuje." };

  const stock: Record<string, number> = {};
  for (const size of base.sizes) {
    const qty = Number(formData.get(`stock-${size}`));
    if (!Number.isInteger(qty) || qty < 0 || qty > 100000) return { error: `Sklad pro velikost ${size} musí být celé číslo od 0.` };
    stock[size] = qty;
  }

  const { id, compareAtPrice, badge, ...rest } = parsed.data;
  await prisma.product.update({
    where: { id },
    data: { ...rest, compareAtPrice: compareAtPrice ?? null, badge: badge || null, stock: JSON.stringify(stock) },
  });

  updateTag(CATALOG_TAG);
  revalidatePath("/admin", "layout");
  return { ok: "Produkt uložen." };
}

// ---- Slevové kódy ----

const discountSchema = z.object({
  code: z
    .string()
    .trim()
    .transform(normalizeCode)
    .pipe(z.string().regex(/^[A-Z0-9_-]{3,30}$/, "Kód může mít 3 až 30 znaků: písmena bez diakritiky, čísla, - a _.")),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.coerce.number().int().min(1, "Hodnota musí být kladná."),
  minSubtotal: z.coerce.number().int().min(0).default(0),
  usageLimit: z.preprocess((v) => (v === "" || v === null ? undefined : v), z.coerce.number().int().min(1).optional()),
  expiresAt: z.preprocess((v) => (v === "" || v === null ? undefined : v), z.coerce.date().optional()),
});

export async function createDiscount(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const parsed = discountSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Zkontrolujte údaje." };
  if (parsed.data.type === "PERCENT" && parsed.data.value > 90) return { error: "Procentní sleva může být nejvýše 90 %." };

  const exists = await prisma.discountCode.findUnique({ where: { code: parsed.data.code } });
  if (exists) return { error: "Kód s tímto názvem už existuje." };

  await prisma.discountCode.create({
    data: {
      code: parsed.data.code,
      type: parsed.data.type,
      value: parsed.data.value,
      minSubtotal: parsed.data.minSubtotal,
      usageLimit: parsed.data.usageLimit ?? null,
      expiresAt: parsed.data.expiresAt ?? null,
    },
  });
  revalidatePath("/admin/slevy");
  return { ok: `Kód ${parsed.data.code} vytvořen.` };
}

export async function toggleDiscount(formData: FormData): Promise<void> {
  await requireAdmin();
  const code = String(formData.get("code") ?? "");
  const row = await prisma.discountCode.findUnique({ where: { code } });
  if (row) await prisma.discountCode.update({ where: { code }, data: { active: !row.active } });
  revalidatePath("/admin/slevy");
}

export async function deleteDiscount(formData: FormData): Promise<void> {
  await requireAdmin();
  await prisma.discountCode.deleteMany({ where: { code: String(formData.get("code") ?? "") } });
  revalidatePath("/admin/slevy");
}

// ---- Recenze ----

export async function setReviewApproved(formData: FormData): Promise<void> {
  await requireAdmin();
  await prisma.review.updateMany({ where: { id: String(formData.get("id") ?? "") }, data: { approved: formData.get("approved") === "1" } });
  revalidatePath("/admin/recenze");
}

export async function deleteReview(formData: FormData): Promise<void> {
  await requireAdmin();
  await prisma.review.deleteMany({ where: { id: String(formData.get("id") ?? "") } });
  revalidatePath("/admin/recenze");
}
