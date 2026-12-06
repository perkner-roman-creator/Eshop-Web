import Stripe from "stripe";
import type { Order, OrderItem } from "@/generated/prisma/client";
import { isCardPaymentEnabled } from "@/lib/payments-config";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/site-url";

type OrderWithItems = Order & { items: OrderItem[] };

let client: Stripe | undefined;

export function getStripe(): Stripe | null {
  if (!isCardPaymentEnabled()) return null;
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY as string);
  return client;
}

// Vytvoří platební stránku Stripe. Částky jsou v haléřích a berou se z objednávky uložené na serveru.
export async function createCheckoutSession(order: OrderWithItems): Promise<string> {
  const stripe = getStripe();
  if (!stripe) throw new Error("Platba kartou není nakonfigurována.");

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = order.items.map((item) => ({
    quantity: item.quantity,
    price_data: {
      currency: "czk",
      unit_amount: item.unitPrice * 100,
      product_data: { name: item.productName, description: `${item.color}, ${item.size}` },
    },
  }));

  if (order.shippingCost > 0) {
    lineItems.push({
      quantity: 1,
      price_data: { currency: "czk", unit_amount: order.shippingCost * 100, product_data: { name: "Doprava" } },
    });
  }

  const discounts: Stripe.Checkout.SessionCreateParams.Discount[] = [];
  if (order.discountAmount > 0) {
    const coupon = await stripe.coupons.create({
      amount_off: order.discountAmount * 100,
      currency: "czk",
      duration: "once",
      name: `Sleva ${order.discountCode ?? ""}`.trim(),
    });
    discounts.push({ coupon: coupon.id });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    discounts,
    customer_email: order.email,
    client_reference_id: order.orderNumber,
    metadata: { orderNumber: order.orderNumber },
    success_url: `${absoluteUrl("/dekujeme")}?objednavka=${order.orderNumber}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${absoluteUrl("/checkout")}?platba=zrusena`,
  });

  await prisma.order.update({ where: { id: order.id }, data: { stripeSession: session.id } });
  if (!session.url) throw new Error("Stripe nevrátil adresu platební stránky.");
  return session.url;
}

// Označí objednávku za zaplacenou. Vrací true jen při přechodu z nezaplacené, aby se potvrzení neposílalo dvakrát.
export async function markOrderPaid(orderNumber: string, sessionId: string): Promise<boolean> {
  const result = await prisma.order.updateMany({
    where: { orderNumber, stripeSession: sessionId, paymentStatus: "UNPAID" },
    data: { paymentStatus: "PAID" },
  });
  return result.count > 0;
}

export async function verifyPaidSession(sessionId: string): Promise<{ orderNumber: string } | null> {
  const stripe = getStripe();
  if (!stripe) return null;

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const orderNumber = session.metadata?.orderNumber;
  if (session.payment_status !== "paid" || !orderNumber) return null;
  return { orderNumber };
}
