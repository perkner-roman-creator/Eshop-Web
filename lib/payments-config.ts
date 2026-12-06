// Platba kartou je zapnutá jen s platným klíčem Stripe v prostředí serveru.
export function isCardPaymentEnabled(): boolean {
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  return /^sk_(test|live)_/.test(key) && !/x{6,}/i.test(key);
}
