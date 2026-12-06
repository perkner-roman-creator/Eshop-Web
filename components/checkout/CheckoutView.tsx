"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { ProductImage } from "@/components/ui/ProductImage";
import { getCartTotals, lineKey, useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { computeTotals, describeDiscount, type DiscountRule } from "@/lib/pricing";
import { customerSchema } from "@/lib/schemas";
import { SHIPPING_METHODS, SITE, getShippingMethod, type PaymentMethod, type ShippingId } from "@/lib/site";
import { buttonClasses } from "@/lib/ui";

type FieldName = "email" | "phone" | "firstName" | "lastName" | "street" | "city" | "postalCode" | "note";
type Errors = Partial<Record<FieldName | "consent" | "pickupPoint", string>>;

const EMPTY_FORM: Record<FieldName, string> = {
  email: "",
  phone: "",
  firstName: "",
  lastName: "",
  street: "",
  city: "",
  postalCode: "",
  note: "",
};

const inputClass =
  "w-full rounded-xl border bg-paper px-4 py-3 text-sm outline-none transition focus:border-ink";

interface CheckoutViewProps {
  cardEnabled: boolean;
  paymentCancelled: boolean;
}

export function CheckoutView({ cardEnabled, paymentCancelled }: CheckoutViewProps) {
  const router = useRouter();
  const { lines } = useCart();
  const { products, getProduct } = useCatalog();
  const cart = getCartTotals(lines, products);
  const [form, setForm] = useState(EMPTY_FORM);
  const [shippingId, setShippingId] = useState<ShippingId>("zasilkovna");
  const [pickupPoint, setPickupPoint] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(cardEnabled ? "CARD" : "COD");
  const [discountInput, setDiscountInput] = useState("");
  const [discount, setDiscount] = useState<DiscountRule | null>(null);
  const [discountMessage, setDiscountMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [checkingCode, setCheckingCode] = useState(false);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const shipping = getShippingMethod(shippingId);
  const totals = computeTotals({ subtotal: cart.subtotal, shippingId, paymentMethod, discount });

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-5 py-24 text-center">
        <p className="font-display text-4xl">Váš košík je prázdný</p>
        <p className="text-stone">Před dokončením objednávky do něj nejdřív přidejte nějaké zboží.</p>
        <Link href="/products" className={buttonClasses("primary", "lg")}>
          Začít nakupovat
        </Link>
      </div>
    );
  }

  function field(name: FieldName, label: string, options: { type?: string; autoComplete?: string; className?: string; optional?: boolean } = {}) {
    const error = errors[name];
    return (
      <div className={options.className}>
        <label htmlFor={`f-${name}`} className="mb-1.5 block text-sm font-medium">
          {label} {options.optional && <span className="font-normal text-stone">(nepovinné)</span>}
        </label>
        <input
          id={`f-${name}`}
          name={name}
          type={options.type ?? "text"}
          autoComplete={options.autoComplete}
          value={form[name]}
          onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `e-${name}` : undefined}
          className={`${inputClass} ${error ? "border-accent" : "border-line"}`}
        />
        {error && (
          <p id={`e-${name}`} className="mt-1 text-sm text-accent">
            {error}
          </p>
        )}
      </div>
    );
  }

  async function applyDiscount() {
    const code = discountInput.trim();
    if (!code) return;
    setCheckingCode(true);
    setDiscountMessage(null);
    try {
      const res = await fetch("/api/discount", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: cart.subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDiscount(null);
        setDiscountMessage({ ok: false, text: data.error ?? "Kód se nepodařilo ověřit." });
        return;
      }
      setDiscount(data.rule as DiscountRule);
      setDiscountMessage({ ok: true, text: `Kód ${data.rule.code} uplatněn (${data.label}).` });
    } catch {
      setDiscountMessage({ ok: false, text: "Kód se nepodařilo ověřit. Zkuste to prosím znovu." });
    } finally {
      setCheckingCode(false);
    }
  }

  function removeDiscount() {
    setDiscount(null);
    setDiscountMessage(null);
    setDiscountInput("");
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setServerError(null);

    const parsed = customerSchema.safeParse({ ...form, note: form.note || undefined });
    const nextErrors: Errors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as FieldName;
        nextErrors[key] ??= issue.message;
      }
    }
    if (shipping?.pickup && !pickupPoint.trim()) nextErrors.pickupPoint = "Zadejte výdejní místo.";
    if (!consent) nextErrors.consent = "Pro odeslání objednávky je potřeba souhlas s obchodními podmínkami.";

    setErrors(nextErrors);
    if (!parsed.success || Object.keys(nextErrors).length > 0) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed.data,
          shippingId,
          pickupPoint: shipping?.pickup ? pickupPoint.trim() : undefined,
          paymentMethod,
          discountCode: discount?.code,
          items: lines.map(({ productId, color, size, quantity }) => ({ productId, color, size, quantity })),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        const fieldErrors: Errors = {};
        for (const [key, messages] of Object.entries((data.fields ?? {}) as Record<string, string[]>)) {
          if (key in EMPTY_FORM || key === "pickupPoint") fieldErrors[key as FieldName | "pickupPoint"] = messages[0];
        }
        setErrors(fieldErrors);
        setServerError(data.error ?? "Objednávku se nepodařilo odeslat.");
        return;
      }

      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl as string);
        return;
      }

      router.push(`/dekujeme?objednavka=${encodeURIComponent(data.orderNumber)}`);
    } catch {
      setServerError("Objednávku se nepodařilo odeslat. Zkontrolujte připojení a zkuste to znovu.");
    } finally {
      setSending(false);
    }
  }

  const optionClass = (selected: boolean) =>
    `flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition ${selected ? "border-ink bg-paper" : "border-line hover:border-ink/50"}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
      <div className="min-w-0 space-y-10">
        {paymentCancelled && (
          <p role="status" className="rounded-2xl bg-sand p-4 text-sm">
            Platba byla zrušena. Objednávka zůstala nezaplacená, můžete to zkusit znovu, nebo zvolit dobírku. Zboží máte stále v košíku.
          </p>
        )}

        <section aria-labelledby="contact-heading">
          <h2 id="contact-heading" className="font-display text-2xl">
            Kontakt
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {field("email", "E-mail", { type: "email", autoComplete: "email" })}
            {field("phone", "Telefon", { type: "tel", autoComplete: "tel" })}
          </div>
        </section>

        <section aria-labelledby="address-heading">
          <h2 id="address-heading" className="font-display text-2xl">
            Fakturační a kontaktní adresa
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {field("firstName", "Jméno", { autoComplete: "given-name" })}
            {field("lastName", "Příjmení", { autoComplete: "family-name" })}
            {field("street", "Ulice a číslo popisné", { autoComplete: "street-address", className: "sm:col-span-2" })}
            {field("postalCode", "PSČ", { autoComplete: "postal-code" })}
            {field("city", "Město", { autoComplete: "address-level2" })}
          </div>
        </section>

        <section aria-labelledby="delivery-heading">
          <h2 id="delivery-heading" className="font-display text-2xl">
            Doprava
          </h2>
          <div className="mt-5 space-y-3" role="radiogroup" aria-labelledby="delivery-heading">
            {SHIPPING_METHODS.map((method) => {
              const cost = computeTotals({ subtotal: cart.subtotal, shippingId: method.id, paymentMethod: "COD", discount }).shipping;
              return (
                <label key={method.id} className={optionClass(shippingId === method.id)}>
                  <input
                    type="radio"
                    name="shipping"
                    value={method.id}
                    checked={shippingId === method.id}
                    onChange={() => setShippingId(method.id)}
                    className="size-4 accent-accent"
                  />
                  <span className="flex-1">
                    <span className="block font-medium">{method.label}</span>
                    <span className="block text-sm text-stone">{method.note}</span>
                  </span>
                  <span className="font-medium">{cost === 0 ? "Zdarma" : formatPrice(cost)}</span>
                </label>
              );
            })}
          </div>

          {shipping?.pickup && (
            <div className="mt-4">
              <label htmlFor="f-pickup" className="mb-1.5 block text-sm font-medium">
                Výdejní místo ({shipping.carrier})
              </label>
              <input
                id="f-pickup"
                value={pickupPoint}
                onChange={(event) => setPickupPoint(event.target.value)}
                placeholder="Název nebo adresa výdejního místa, případně jeho ID"
                aria-invalid={errors.pickupPoint ? true : undefined}
                className={`${inputClass} ${errors.pickupPoint ? "border-accent" : "border-line"}`}
              />
              {errors.pickupPoint && <p className="mt-1 text-sm text-accent">{errors.pickupPoint}</p>}
              <p className="mt-2 text-xs text-stone">Výdejní místo najdete na webu přepravce. Zadejte jeho název nebo ID.</p>
            </div>
          )}
        </section>

        <section aria-labelledby="payment-heading">
          <h2 id="payment-heading" className="font-display text-2xl">
            Platba
          </h2>
          <div className="mt-5 space-y-3" role="radiogroup" aria-labelledby="payment-heading">
            {cardEnabled && (
              <label className={optionClass(paymentMethod === "CARD")}>
                <input type="radio" name="payment" checked={paymentMethod === "CARD"} onChange={() => setPaymentMethod("CARD")} className="size-4 accent-accent" />
                <span className="flex-1">
                  <span className="block font-medium">Online kartou</span>
                  <span className="block text-sm text-stone">Bezpečná platba přes Stripe</span>
                </span>
              </label>
            )}
            <label className={optionClass(paymentMethod === "COD")}>
              <input type="radio" name="payment" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} className="size-4 accent-accent" />
              <span className="flex-1">
                <span className="block font-medium">Dobírkou při převzetí</span>
                <span className="block text-sm text-stone">Zaplatíte kurýrovi nebo na výdejním místě</span>
              </span>
              <span className="font-medium">{SITE.codFee === 0 ? "Zdarma" : formatPrice(SITE.codFee)}</span>
            </label>
          </div>
          {!cardEnabled && <p className="mt-3 text-sm text-stone">Platba kartou je zatím nedostupná.</p>}
        </section>

        <section aria-labelledby="note-heading">
          <h2 id="note-heading" className="font-display text-2xl">
            Poznámka
          </h2>
          <div className="mt-5">
            <label htmlFor="f-note" className="mb-1.5 block text-sm font-medium">
              Vzkaz k objednávce <span className="font-normal text-stone">(nepovinné)</span>
            </label>
            <textarea
              id="f-note"
              rows={3}
              maxLength={500}
              value={form.note}
              onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
              className={`${inputClass} resize-none border-line`}
            />
            {errors.note && <p className="mt-1 text-sm text-accent">{errors.note}</p>}
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-3xl border border-line bg-paper p-7 lg:sticky lg:top-28">
        <h2 className="font-display text-2xl">Vaše objednávka</h2>

        <ul className="mt-5 divide-y divide-line">
          {lines.map((line) => {
            const product = getProduct(line.productId);
            if (!product) return null;
            return (
              <li key={lineKey(line)} className="flex gap-4 py-4">
                <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl" style={{ backgroundColor: product.tint }}>
                  <ProductImage product={product} colorName={line.color} sizes="64px" />
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-medium">{product.name}</p>
                  <p className="mt-0.5 text-stone">
                    {line.color} · {line.size} · {line.quantity} ks
                  </p>
                </div>
                <p className="whitespace-nowrap text-sm font-medium">{formatPrice(product.price * line.quantity)}</p>
              </li>
            );
          })}
        </ul>

        <div className="mt-2 border-t border-line pt-5">
          {discount ? (
            <div className="flex items-center justify-between rounded-xl bg-sand px-4 py-3 text-sm">
              <span>
                Kód <strong>{discount.code}</strong> ({describeDiscount(discount)})
              </span>
              <button type="button" onClick={removeDiscount} className="text-stone underline underline-offset-4 hover:text-ink">
                Odebrat
              </button>
            </div>
          ) : (
            <div>
              <label htmlFor="f-discount" className="mb-1.5 block text-sm font-medium">
                Slevový kód
              </label>
              <div className="flex gap-2">
                <input
                  id="f-discount"
                  value={discountInput}
                  onChange={(event) => setDiscountInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void applyDiscount();
                    }
                  }}
                  autoCapitalize="characters"
                  className={`${inputClass} border-line uppercase`}
                />
                <button type="button" onClick={applyDiscount} disabled={checkingCode} className={`${buttonClasses("secondary", "md")} shrink-0`}>
                  {checkingCode ? "…" : "Použít"}
                </button>
              </div>
            </div>
          )}
          {discountMessage && (
            <p role="status" className={`mt-2 text-sm ${discountMessage.ok ? "text-emerald-700" : "text-accent"}`}>
              {discountMessage.text}
            </p>
          )}
        </div>

        <dl className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-stone">Mezisoučet</dt>
            <dd>{formatPrice(totals.subtotal)}</dd>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <dt>Sleva</dt>
              <dd>−{formatPrice(totals.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-stone">Doprava</dt>
            <dd>{totals.shipping === 0 ? "Zdarma" : formatPrice(totals.shipping)}</dd>
          </div>
          {totals.paymentFee > 0 && (
            <div className="flex justify-between">
              <dt className="text-stone">Dobírka</dt>
              <dd>{formatPrice(totals.paymentFee)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-line pt-4 text-lg font-semibold">
            <dt>Celkem</dt>
            <dd>{formatPrice(totals.total)}</dd>
          </div>
          <p className="text-xs text-stone">Ceny jsou uvedeny včetně DPH.</p>
        </dl>

        <div className="mt-6">
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              aria-invalid={errors.consent ? true : undefined}
              className="mt-0.5 size-4 shrink-0 accent-accent"
            />
            <span>
              Souhlasím s{" "}
              <Link href="/obchodni-podminky" target="_blank" className="underline underline-offset-4">
                obchodními podmínkami
              </Link>{" "}
              a beru na vědomí{" "}
              <Link href="/ochrana-osobnich-udaju" target="_blank" className="underline underline-offset-4">
                zásady ochrany osobních údajů
              </Link>
              . Vrácení zboží je možné do {SITE.returnDays} dní.
            </span>
          </label>
          {errors.consent && <p className="mt-2 text-sm text-accent">{errors.consent}</p>}
        </div>

        <button type="submit" disabled={sending} className={`${buttonClasses("primary", "lg")} mt-6 w-full`}>
          {sending
            ? "Odesílám objednávku…"
            : paymentMethod === "CARD"
              ? `Zaplatit kartou · ${formatPrice(totals.total)}`
              : `Odeslat objednávku · ${formatPrice(totals.total)}`}
        </button>

        {serverError && (
          <p role="alert" className="animate-fade-in mt-4 rounded-xl bg-accent/10 p-4 text-sm text-accent">
            {serverError}
          </p>
        )}

        <Link href="/cart" className="mt-5 block text-center text-sm text-stone underline-offset-4 hover:text-ink hover:underline">
          Zpět do košíku
        </Link>
      </aside>
    </form>
  );
}
