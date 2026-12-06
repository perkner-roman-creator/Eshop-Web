import nodemailer, { type Transporter } from "nodemailer";
import type { Order, OrderItem } from "@/generated/prisma/client";
import { formatPrice } from "@/lib/format";
import { SITE } from "@/lib/site";
import { absoluteUrl } from "@/lib/site-url";

type OrderWithItems = Order & { items: OrderItem[] };

let transporter: Transporter | undefined;

export function isEmailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.EMAIL_FROM);
}

function getTransporter(): Transporter {
  transporter ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_PORT === "465",
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transporter;
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

// E-maily nikdy neshodí zpracování objednávky. Bez nastavené SMTP se jen zapíšou do logu serveru.
export async function sendEmail(options: { to: string; subject: string; html: string }): Promise<boolean> {
  if (!isEmailConfigured()) {
    console.info(`[e-mail nenakonfigurován] Komu: ${options.to} | Předmět: ${options.subject}`);
    return false;
  }

  try {
    await getTransporter().sendMail({ from: process.env.EMAIL_FROM, ...options });
    return true;
  } catch (error) {
    console.error("Odeslání e-mailu selhalo:", error);
    return false;
  }
}

function layout(title: string, body: string): string {
  return `<!doctype html><html lang="cs"><body style="margin:0;background:#f6f3ee;font-family:Arial,Helvetica,sans-serif;color:#1b1b1b">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
<p style="font-size:22px;margin:0 0 24px"><strong>${escapeHtml(SITE.name)}</strong></p>
<div style="background:#ffffff;border-radius:16px;padding:28px">
<h1 style="font-size:22px;margin:0 0 16px">${escapeHtml(title)}</h1>${body}</div>
<p style="font-size:12px;color:#777;margin:20px 0 0">Tento e-mail byl odeslán automaticky.</p>
</div></body></html>`;
}

function itemsTable(order: OrderWithItems): string {
  const rows = order.items
    .map(
      (item) => `<tr>
<td style="padding:8px 0;border-bottom:1px solid #eee">${escapeHtml(item.productName)}<br><span style="color:#777;font-size:13px">${escapeHtml(item.color)} · ${escapeHtml(item.size)} · ${item.quantity} ks</span></td>
<td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap">${formatPrice(item.unitPrice * item.quantity)}</td></tr>`,
    )
    .join("");

  const discount = order.discountAmount > 0 ? `<p style="margin:4px 0">Sleva (${escapeHtml(order.discountCode ?? "")}): −${formatPrice(order.discountAmount)}</p>` : "";

  return `<table style="width:100%;border-collapse:collapse;font-size:15px">${rows}</table>
${discount}<p style="margin:4px 0">Doprava a platba: ${order.shippingCost === 0 ? "zdarma" : formatPrice(order.shippingCost)}</p>
<p style="font-size:18px;margin:12px 0 0"><strong>Celkem: ${formatPrice(order.total)}</strong></p>`;
}

function deliveryInfo(order: OrderWithItems): string {
  const place = order.pickupPoint
    ? `${escapeHtml(order.shippingMethod)}<br>Výdejní místo: ${escapeHtml(order.pickupPoint)}`
    : `${escapeHtml(order.shippingMethod)}`;
  return `<p style="margin:20px 0 4px"><strong>Doprava</strong></p><p style="margin:0">${place}<br>${escapeHtml(order.firstName)} ${escapeHtml(order.lastName)}, ${escapeHtml(order.street)}, ${escapeHtml(order.postalCode)} ${escapeHtml(order.city)}</p>`;
}

export function sendOrderConfirmation(order: OrderWithItems): Promise<boolean> {
  const payment =
    order.paymentMethod === "CARD"
      ? "Platbu kartou jsme přijali."
      : "Platba proběhne při převzetí zásilky (dobírka).";

  const html = layout(
    `Děkujeme za objednávku ${order.orderNumber}`,
    `<p style="margin:0 0 16px">Vaši objednávku jsme přijali a do 24 hodin ji odešleme. ${escapeHtml(payment)}</p>${itemsTable(order)}${deliveryInfo(order)}`,
  );
  return sendEmail({ to: order.email, subject: `Potvrzení objednávky ${order.orderNumber}`, html });
}

export function sendOwnerNotification(order: OrderWithItems): Promise<boolean> {
  const to = process.env.OWNER_EMAIL;
  if (!to) return Promise.resolve(false);

  const html = layout(
    `Nová objednávka ${order.orderNumber}`,
    `<p style="margin:0 0 16px">${escapeHtml(order.firstName)} ${escapeHtml(order.lastName)} (${escapeHtml(order.email)}, ${escapeHtml(order.phone)})<br>Platba: ${order.paymentMethod === "CARD" ? "karta" : "dobírka"}</p>${itemsTable(order)}${deliveryInfo(order)}<p style="margin-top:20px"><a href="${absoluteUrl(`/admin/objednavky/${order.id}`)}">Otevřít v administraci</a></p>`,
  );
  return sendEmail({ to, subject: `Nová objednávka ${order.orderNumber} (${formatPrice(order.total)})`, html });
}

export function sendShippedEmail(order: OrderWithItems): Promise<boolean> {
  const tracking = order.trackingNumber
    ? `<p style="margin:0 0 8px">Číslo zásilky: <strong>${escapeHtml(order.trackingNumber)}</strong>${order.carrier ? ` (${escapeHtml(order.carrier)})` : ""}</p>`
    : "";
  const html = layout(
    `Objednávka ${order.orderNumber} je na cestě`,
    `<p style="margin:0 0 16px">Odeslali jsme vaši objednávku.</p>${tracking}${deliveryInfo(order)}`,
  );
  return sendEmail({ to: order.email, subject: `Objednávka ${order.orderNumber} byla odeslána`, html });
}

export function sendWelcomeEmail(email: string, unsubscribeUrl: string): Promise<boolean> {
  const html = layout(
    "Vítejte u FashionHub",
    `<p style="margin:0 0 16px">Děkujeme za přihlášení k odběru novinek. Budeme vás informovat o nových kolekcích a akcích.</p>
<p style="margin:0;font-size:13px;color:#777">Odběr můžete kdykoli zrušit: <a href="${escapeHtml(unsubscribeUrl)}">odhlásit odběr</a>.</p>`,
  );
  return sendEmail({ to: email, subject: `Vítejte u ${SITE.name}`, html });
}
