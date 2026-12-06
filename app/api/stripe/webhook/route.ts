import { NextRequest, NextResponse } from "next/server";
import { confirmCardPayment } from "@/lib/order-flow";
import { getStripe } from "@/lib/stripe";

// Záloha k ověření platby na stránce poděkování: Stripe sem posílá událost o dokončené platbě.
export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Webhook není nakonfigurován." }, { status: 501 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Chybí podpis." }, { status: 400 });

  let event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Neplatný podpis." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    await confirmCardPayment(event.data.object.id);
  }

  return NextResponse.json({ received: true });
}
