"use client";

import { useActionState } from "react";
import { createDiscount, login, updateOrder, updateProduct, type FormState } from "@/app/admin/actions";
import { buttonClasses } from "@/lib/ui";

const inputClass = "w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-sm outline-none transition focus:border-ink";
const labelClass = "mb-1.5 block text-sm font-medium";
const INITIAL: FormState = {};

function Status({ state }: { state: FormState }) {
  if (state.error) return <p role="alert" className="rounded-xl bg-accent/10 p-3 text-sm text-accent">{state.error}</p>;
  if (state.ok) return <p role="status" className="rounded-xl bg-emerald-600/10 p-3 text-sm text-emerald-700">{state.ok}</p>;
  return null;
}

export function LoginForm() {
  const [state, action, pending] = useActionState(login, INITIAL);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="password" className={labelClass}>Heslo</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </div>
      <Status state={state} />
      <button type="submit" disabled={pending} className={`${buttonClasses("primary", "md")} w-full`}>
        {pending ? "Přihlašuji…" : "Přihlásit se"}
      </button>
    </form>
  );
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Nová",
  SHIPPED: "Odeslaná",
  DELIVERED: "Doručená",
  CANCELLED: "Zrušená",
};

export function OrderUpdateForm({ id, status, trackingNumber }: { id: string; status: string; trackingNumber: string }) {
  const [state, action, pending] = useActionState(updateOrder, INITIAL);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <div>
        <label htmlFor="status" className={labelClass}>Stav objednávky</label>
        <select id="status" name="status" defaultValue={status} className={inputClass}>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="trackingNumber" className={labelClass}>Číslo zásilky</label>
        <input id="trackingNumber" name="trackingNumber" defaultValue={trackingNumber} className={inputClass} />
        <p className="mt-1 text-xs text-stone">Při změně na Odeslaná se zákazníkovi odešle e-mail s tímto číslem (je-li nastavená SMTP).</p>
      </div>
      <Status state={state} />
      <button type="submit" disabled={pending} className={buttonClasses("primary", "md")}>{pending ? "Ukládám…" : "Uložit"}</button>
    </form>
  );
}

interface ProductFormProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    compareAtPrice: number | null;
    badge: string | null;
    active: boolean;
    sizes: string[];
    stock: Record<string, number>;
  };
}

export function ProductEditForm({ product }: ProductFormProps) {
  const [state, action, pending] = useActionState(updateProduct, INITIAL);
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="id" value={product.id} />
      <div>
        <label htmlFor="name" className={labelClass}>Název</label>
        <input id="name" name="name" defaultValue={product.name} required className={inputClass} />
      </div>
      <div>
        <label htmlFor="description" className={labelClass}>Popis</label>
        <textarea id="description" name="description" defaultValue={product.description} rows={4} required className={`${inputClass} resize-y`} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="price" className={labelClass}>Cena (Kč)</label>
          <input id="price" name="price" type="number" min={1} defaultValue={product.price} required className={inputClass} />
        </div>
        <div>
          <label htmlFor="compareAtPrice" className={labelClass}>Původní cena (Kč)</label>
          <input id="compareAtPrice" name="compareAtPrice" type="number" min={1} defaultValue={product.compareAtPrice ?? ""} className={inputClass} />
        </div>
        <div>
          <label htmlFor="badge" className={labelClass}>Štítek</label>
          <select id="badge" name="badge" defaultValue={product.badge ?? ""} className={inputClass}>
            <option value="">Bez štítku</option>
            <option value="Novinka">Novinka</option>
            <option value="Bestseller">Bestseller</option>
            <option value="Výprodej">Výprodej</option>
          </select>
        </div>
      </div>

      <fieldset>
        <legend className={labelClass}>Sklad podle velikostí (ks)</legend>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {product.sizes.map((size) => (
            <div key={size}>
              <label htmlFor={`stock-${size}`} className="mb-1 block text-xs text-stone">{size}</label>
              <input id={`stock-${size}`} name={`stock-${size}`} type="number" min={0} defaultValue={product.stock[size] ?? 0} className={inputClass} />
            </div>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" name="active" defaultChecked={product.active} className="size-4 accent-accent" />
        Zobrazovat v obchodě
      </label>

      <Status state={state} />
      <button type="submit" disabled={pending} className={buttonClasses("primary", "md")}>{pending ? "Ukládám…" : "Uložit produkt"}</button>
    </form>
  );
}

export function DiscountCreateForm() {
  const [state, action, pending] = useActionState(createDiscount, INITIAL);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="code" className={labelClass}>Kód</label>
        <input id="code" name="code" required placeholder="například JARO10" className={`${inputClass} uppercase`} />
      </div>
      <div>
        <label htmlFor="type" className={labelClass}>Typ slevy</label>
        <select id="type" name="type" className={inputClass}>
          <option value="PERCENT">Procenta (%)</option>
          <option value="FIXED">Pevná částka (Kč)</option>
        </select>
      </div>
      <div>
        <label htmlFor="value" className={labelClass}>Hodnota</label>
        <input id="value" name="value" type="number" min={1} required className={inputClass} />
      </div>
      <div>
        <label htmlFor="minSubtotal" className={labelClass}>Minimální nákup (Kč)</label>
        <input id="minSubtotal" name="minSubtotal" type="number" min={0} defaultValue={0} className={inputClass} />
      </div>
      <div>
        <label htmlFor="usageLimit" className={labelClass}>Limit použití (volitelné)</label>
        <input id="usageLimit" name="usageLimit" type="number" min={1} className={inputClass} />
      </div>
      <div>
        <label htmlFor="expiresAt" className={labelClass}>Platí do (volitelné)</label>
        <input id="expiresAt" name="expiresAt" type="date" className={inputClass} />
      </div>
      <div className="space-y-3 sm:col-span-2">
        <Status state={state} />
        <button type="submit" disabled={pending} className={buttonClasses("primary", "md")}>{pending ? "Vytvářím…" : "Vytvořit kód"}</button>
      </div>
    </form>
  );
}
