"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIcon } from "@/components/ui/icons";
import { buttonClasses } from "@/lib/ui";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!consent) {
      setError("Pro odběr novinek je potřeba souhlas se zpracováním e-mailu.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.fields?.email?.[0] ?? data.error ?? "Přihlášení se nepodařilo.");
        return;
      }
      setDone(true);
    } catch {
      setError("Přihlášení se nepodařilo. Zkontrolujte připojení a zkuste to znovu.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-5 pt-28 sm:px-8" aria-labelledby="newsletter-heading">
      <div className="grid gap-8 rounded-4xl bg-night p-8 text-cream sm:p-12 lg:grid-cols-2 lg:items-center lg:gap-16 lg:p-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent-light">Newsletter</p>
          <h2 id="newsletter-heading" className="mt-3 font-display text-4xl leading-tight tracking-tight sm:text-5xl">
            Novinky <span className="italic text-accent-light">dřív než ostatní.</span>
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-cream/70">Nové kousky, tipy na outfity a informace o slevách přímo do vaší schránky.</p>
        </div>

        {done ? (
          <p role="status" className="flex items-center gap-3 rounded-2xl bg-emerald-500/15 p-5 text-emerald-300">
            <CheckIcon className="shrink-0" /> Děkujeme, váš e-mail jsme uložili.
          </p>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="newsletter-email" className="sr-only">
                Váš e-mail
              </label>
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                placeholder="vas@email.cz"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={error ? true : undefined}
                className="min-w-0 flex-1 rounded-full border border-cream/25 bg-cream/10 px-6 py-4 text-cream outline-none transition placeholder:text-cream/45 focus:border-cream"
              />
              <button type="submit" disabled={sending} className={buttonClasses("light", "lg")}>
                {sending ? "Odesílám…" : "Odebírat"}
              </button>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-cream/70">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-accent"
              />
              <span>
                Souhlasím se zpracováním e-mailu pro zasílání novinek. Podrobnosti najdete v{" "}
                <Link href="/obchodni-podminky" className="underline underline-offset-4 hover:text-cream">
                  obchodních podmínkách
                </Link>
                .
              </span>
            </label>

            {error && (
              <p role="alert" className="animate-fade-in mt-4 rounded-xl bg-accent/15 p-3 text-sm text-cream">
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
