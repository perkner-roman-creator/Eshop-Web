import { prisma } from "@/lib/prisma";
import { sendOrderConfirmation, sendOwnerNotification } from "@/lib/email";
import { verifyPaidSession, markOrderPaid } from "@/lib/stripe";

export async function notifyNewOrder(orderNumber: string): Promise<void> {
  const order = await prisma.order.findUnique({ where: { orderNumber }, include: { items: true } });
  if (!order) return;
  await Promise.all([sendOrderConfirmation(order), sendOwnerNotification(order)]);
}

// Ověří u Stripe, že relace je zaplacená, označí objednávku a (jen jednou) odešle potvrzení.
export async function confirmCardPayment(sessionId: string): Promise<{ orderNumber: string } | null> {
  const verified = await verifyPaidSession(sessionId);
  if (!verified) return null;

  if (await markOrderPaid(verified.orderNumber, sessionId)) {
    await notifyNewOrder(verified.orderNumber);
  }
  return verified;
}
