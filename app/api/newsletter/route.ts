import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendWelcomeEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { subscribeSchema } from "@/lib/schemas";
import { absoluteUrl } from "@/lib/site-url";

export async function POST(req: NextRequest) {
  if (isRateLimited(`newsletter:${clientIp(req)}`, 5)) {
    return NextResponse.json({ error: "Příliš mnoho pokusů. Zkuste to prosím za chvíli." }, { status: 429 });
  }

  const parsed = subscribeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Zkontrolujte prosím vyplněné údaje.", fields: z.flattenError(parsed.error).fieldErrors },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const existing = await prisma.subscriber.findUnique({ where: { email } });
    let token: string | null = null;

    if (!existing) {
      token = (await prisma.subscriber.create({ data: { email } })).token;
    } else if (existing.unsubscribedAt) {
      await prisma.subscriber.update({ where: { email }, data: { unsubscribedAt: null } });
      token = existing.token;
    }

    if (token) void sendWelcomeEmail(email, absoluteUrl(`/odhlasit?token=${token}`));
  } catch (error) {
    const isDuplicate = typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
    if (!isDuplicate) {
      console.error("Subscribe error:", error);
      return NextResponse.json({ error: "Přihlášení se nepodařilo. Zkuste to prosím znovu." }, { status: 500 });
    }
  }

  // Odpověď je stejná i pro již přihlášený e-mail, aby se nedalo zjišťovat, kdo odebírá.
  return NextResponse.json({ ok: true }, { status: 201 });
}
