import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "fh_admin";
const MAX_AGE_SECONDS = 60 * 60 * 8;

export function isAdminConfigured(): boolean {
  return (process.env.ADMIN_PASSWORD ?? "").length >= 8;
}

function sessionValue(): string {
  const secret = process.env.ADMIN_SESSION_SECRET || (process.env.ADMIN_PASSWORD ?? "");
  return createHmac("sha256", secret).update("fashionhub-admin-session-v1").digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

export function verifyPassword(input: string): boolean {
  return isAdminConfigured() && safeEqual(input, process.env.ADMIN_PASSWORD as string);
}

export async function createAdminSession(): Promise<void> {
  (await cookies()).set(COOKIE, sessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroyAdminSession(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin(): Promise<boolean> {
  if (!isAdminConfigured()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  return value !== undefined && safeEqual(value, sessionValue());
}

// Každá stránka a každá akce v administraci musí začínat touto kontrolou.
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/prihlaseni");
}
