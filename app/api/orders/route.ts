import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { CATALOG_TAG } from "@/lib/catalog-data";
import { notifyNewOrder } from "@/lib/order-flow";
import { StockError, createOrder, priceOrder, restoreStock } from "@/lib/orders";
import { isCardPaymentEnabled } from "@/lib/payments-config";
import { prisma } from "@/lib/prisma";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { orderSchema } from "@/lib/schemas";
import { createCheckoutSession } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  if (isRateLimited(`orders:${clientIp(req)}`, 5)) {
    return NextResponse.json({ error: "Příliš mnoho pokusů. Zkuste to prosím za chvíli." }, { status: 429 });
  }

  const parsed = orderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Zkontrolujte prosím vyplněné údaje.", fields: z.flattenError(parsed.error).fieldErrors },
      { status: 400 },
    );
  }

  if (parsed.data.paymentMethod === "CARD" && !isCardPaymentEnabled()) {
    return NextResponse.json({ error: "Platba kartou momentálně není dostupná. Zvolte prosím jiný způsob platby." }, { status: 400 });
  }

  const pricing = await priceOrder(parsed.data);
  if (!pricing.ok) {
    return NextResponse.json({ error: pricing.error }, { status: 400 });
  }

  try {
    const order = await createOrder(parsed.data, pricing);
    revalidateTag(CATALOG_TAG, { expire: 0 });

    if (order.paymentMethod === "CARD") {
      try {
        const checkoutUrl = await createCheckoutSession(order);
        return NextResponse.json({ orderNumber: order.orderNumber, total: order.total, checkoutUrl }, { status: 201 });
      } catch (error) {
        console.error("Vytvoření platby selhalo:", error);
        await prisma.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } });
        await restoreStock(order.id);
        revalidateTag(CATALOG_TAG, { expire: 0 });
        return NextResponse.json({ error: "Platební bránu se nepodařilo spustit. Zkuste to prosím znovu nebo zvolte dobírku." }, { status: 502 });
      }
    }

    await notifyNewOrder(order.orderNumber);
    return NextResponse.json({ orderNumber: order.orderNumber, total: order.total }, { status: 201 });
  } catch (error) {
    if (error instanceof StockError) {
      revalidateTag(CATALOG_TAG, { expire: 0 });
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("Create order error:", error);
    return NextResponse.json({ error: "Objednávku se nepodařilo uložit. Zkuste to prosím znovu." }, { status: 500 });
  }
}
