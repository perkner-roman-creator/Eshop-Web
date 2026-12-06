import { deleteReview, setReviewApproved } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const dateFormatter = new Intl.DateTimeFormat("cs-CZ", { dateStyle: "medium" });

export default async function AdminReviewsPage() {
  await requireAdmin();
  const reviews = await prisma.review.findMany({ orderBy: [{ approved: "asc" }, { createdAt: "desc" }], take: 200 });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl tracking-tight">Recenze</h1>
      <p className="max-w-2xl text-sm text-stone">Nové recenze se v obchodě zobrazí až po schválení. Zveřejňujte jen skutečné recenze zákazníků.</p>

      {reviews.length === 0 ? (
        <p className="text-stone">Zatím žádné recenze.</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-2xl border border-line bg-paper p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {review.author} · {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                  </p>
                  <p className="text-xs text-stone">{review.productSlug} · {dateFormatter.format(review.createdAt)}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${review.approved ? "bg-emerald-600/10 text-emerald-700" : "bg-accent/10 text-accent"}`}>
                  {review.approved ? "Zveřejněná" : "Čeká na schválení"}
                </span>
              </div>
              {review.title && <p className="mt-3 font-medium">{review.title}</p>}
              <p className="mt-1 whitespace-pre-line text-sm text-stone">{review.body}</p>
              <div className="mt-4 flex gap-5 text-sm">
                <form action={setReviewApproved}>
                  <input type="hidden" name="id" value={review.id} />
                  <input type="hidden" name="approved" value={review.approved ? "0" : "1"} />
                  <button type="submit" className="underline underline-offset-4 hover:text-accent">{review.approved ? "Skrýt" : "Schválit"}</button>
                </form>
                <form action={deleteReview}>
                  <input type="hidden" name="id" value={review.id} />
                  <button type="submit" className="text-accent underline underline-offset-4">Smazat</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
