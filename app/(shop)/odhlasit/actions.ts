"use server";

import { prisma } from "@/lib/prisma";

export async function unsubscribe(token: string): Promise<{ ok: boolean }> {
  if (!/^[a-z0-9]{10,40}$/i.test(token)) return { ok: false };
  const result = await prisma.subscriber.updateMany({ where: { token, unsubscribedAt: null }, data: { unsubscribedAt: new Date() } });
  const exists = result.count > 0 || (await prisma.subscriber.count({ where: { token } })) > 0;
  return { ok: exists };
}
