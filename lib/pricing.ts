import { SITE, getShippingMethod, type PaymentMethod } from "@/lib/site";

export interface DiscountRule {
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  minSubtotal: number;
}

export function discountAmount(subtotal: number, rule: DiscountRule | null | undefined): number {
  if (!rule || subtotal < rule.minSubtotal) return 0;
  const raw = rule.type === "PERCENT" ? Math.floor((subtotal * rule.value) / 100) : rule.value;
  return Math.max(0, Math.min(raw, subtotal));
}

export function shippingCostFor(shippingId: string, subtotalAfterDiscount: number): number {
  const method = getShippingMethod(shippingId);
  if (!method) return 0;
  return subtotalAfterDiscount >= SITE.freeShippingThreshold ? 0 : method.price;
}

export interface OrderTotals {
  subtotal: number;
  discount: number;
  shipping: number;
  paymentFee: number;
  total: number;
}

export function computeTotals(input: {
  subtotal: number;
  shippingId: string;
  paymentMethod: PaymentMethod;
  discount?: DiscountRule | null;
}): OrderTotals {
  const discount = discountAmount(input.subtotal, input.discount);
  const afterDiscount = input.subtotal - discount;
  const shipping = input.subtotal === 0 ? 0 : shippingCostFor(input.shippingId, afterDiscount);
  const paymentFee = input.subtotal > 0 && input.paymentMethod === "COD" ? SITE.codFee : 0;
  return { subtotal: input.subtotal, discount, shipping, paymentFee, total: afterDiscount + shipping + paymentFee };
}

export function describeDiscount(rule: Pick<DiscountRule, "type" | "value">): string {
  return rule.type === "PERCENT" ? `−${rule.value} %` : `−${rule.value} Kč`;
}
