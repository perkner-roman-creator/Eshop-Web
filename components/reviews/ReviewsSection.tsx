"use client";

import { useState } from "react";
import { StarIcon } from "@/components/ui/icons";
import { Rating } from "@/components/ui/Rating";
import { plural } from "@/lib/format";
import { setReviewsData, useReviews, type ReviewsData } from "@/lib/reviews-store";
import { buttonClasses } from "@/lib/ui";

type FieldErrors = Partial<Record<"author" | "rating" | "title" | "body", string[]>>;

const dateFormatter = new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "long", year: "numeric" });

export function ReviewsSection({ slug }: { slug: string }) {
  const state = useReviews(slug);
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    setErrors({});
    setMessage(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, author, rating, title: title || undefined, body }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrors(data.fields ?? {});
        setMessage({ type: "error", text: data.error ?? "Recenzi se nepodařilo odeslat." });
        return;
      }

      setReviewsData(slug, data as ReviewsData);
      setAuthor("");
      setRating(0);
      setTitle("");
      setBody("");
      setMessage({ type: "success", text: "Děkujeme! Recenze se zobrazí po schválení." });
    } catch {
      setMessage({ type: "error", text: "Recenzi se nepodařilo odeslat. Zkontrolujte připojení." });
    } finally {
      setSending(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm outline-none transition focus:border-ink";

  return (
    <section id="recenze" className="mt-24 scroll-mt-28" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="font-display text-3xl tracking-tight sm:text-4xl">
        Recenze zákazníků
      </h2>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-16">
        <div>
          {state === null && <p className="text-stone">Načítám recenze…</p>}
          {state?.status === "error" && (
            <p className="rounded-xl bg-sand p-4 text-sm text-stone">Recenze se teď nepodařilo načíst.</p>
          )}

          {state?.status === "ready" && state.data.count === 0 && (
            <p className="rounded-2xl bg-sand p-6 text-stone">Tento produkt zatím nikdo neohodnotil. Buďte první.</p>
          )}

          {state?.status === "ready" && state.data.count > 0 && (
            <>
              <div className="flex items-center gap-4">
                <span className="font-display text-5xl">{state.data.average.toFixed(1).replace(".", ",")}</span>
                <div>
                  <Rating value={state.data.average} />
                  <p className="mt-1 text-sm text-stone">
                    {state.data.count} {plural(state.data.count, "recenze", "recenze", "recenzí")}
                  </p>
                </div>
              </div>

              <ul className="mt-8 divide-y divide-line border-y border-line">
                {state.data.reviews.map((review) => (
                  <li key={review.id} className="py-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Rating value={review.rating} />
                      <time className="text-sm text-stone" dateTime={review.createdAt}>
                        {dateFormatter.format(new Date(review.createdAt))}
                      </time>
                    </div>
                    {review.title && <p className="mt-3 font-medium">{review.title}</p>}
                    <p className="mt-2 whitespace-pre-wrap leading-relaxed text-stone">{review.body}</p>
                    <p className="mt-3 text-sm font-medium">{review.author}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate className="h-fit space-y-4 rounded-3xl border border-line bg-paper p-6 sm:p-8">
          <h3 className="font-display text-2xl">Napsat recenzi</h3>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Vaše hodnocení</legend>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value} z 5 hvězdiček`}
                  aria-pressed={rating === value}
                  className={`p-1 transition hover:scale-110 ${value <= rating ? "text-accent" : "text-line"}`}
                >
                  <StarIcon width={28} height={28} />
                </button>
              ))}
            </div>
            {errors.rating && <p className="mt-1 text-sm text-accent">{errors.rating[0]}</p>}
          </fieldset>

          <div>
            <label htmlFor="review-author" className="mb-1.5 block text-sm font-medium">
              Jméno
            </label>
            <input id="review-author" value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={40} className={inputClass} />
            {errors.author && <p className="mt-1 text-sm text-accent">{errors.author[0]}</p>}
          </div>

          <div>
            <label htmlFor="review-title" className="mb-1.5 block text-sm font-medium">
              Nadpis <span className="font-normal text-stone">(nepovinné)</span>
            </label>
            <input id="review-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} className={inputClass} />
            {errors.title && <p className="mt-1 text-sm text-accent">{errors.title[0]}</p>}
          </div>

          <div>
            <label htmlFor="review-body" className="mb-1.5 block text-sm font-medium">
              Vaše zkušenost
            </label>
            <textarea
              id="review-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              maxLength={1000}
              className={`${inputClass} resize-none`}
            />
            {errors.body && <p className="mt-1 text-sm text-accent">{errors.body[0]}</p>}
          </div>

          <button type="submit" disabled={sending} className={`${buttonClasses("primary", "lg")} w-full`}>
            {sending ? "Odesílám…" : "Odeslat recenzi"}
          </button>

          {message && (
            <p
              role="status"
              className={`rounded-xl p-4 text-sm ${message.type === "error" ? "bg-accent/10 text-accent" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"}`}
            >
              {message.text}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
