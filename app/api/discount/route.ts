import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { describeDiscount, discountAmount } from "@/lib/pricing";
import { lookupDiscount } from "@/lib/orders";
import { clientIp, isRateLimited } from "@/lib/rate-limit";

const bodySchema = z.object({
  code: z.string().trim().min(1).max(40),
  subtotal: z.number().int().min(0).max(1_000_000),
});

export async function POST(req: NextRequest) {
  if (isRateLimited(`discount:${clientIp(req)}`, 20)) {
    return NextResponse.json({ error: "Příliš mnoho pokusů. Zkuste to prosím za chvíli." }, { status: 429 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Zadejte slevový kód." }, { status: 400 });
  }

  const lookup = await lookupDiscount(parsed.data.code, parsed.data.subtotal);
  if (!lookup.ok) {
    return NextResponse.json({ error: lookup.error }, { status: 400 });
  }

  return NextResponse.json({
    rule: lookup.rule,
    label: describeDiscount(lookup.rule),
    amount: discountAmount(parsed.data.subtotal, lookup.rule),
  });
}
