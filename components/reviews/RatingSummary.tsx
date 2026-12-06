"use client";

import { Rating } from "@/components/ui/Rating";
import { useReviews } from "@/lib/reviews-store";

export function RatingSummary({ slug }: { slug: string }) {
  const state = useReviews(slug);

  if (state?.status !== "ready") return <div className="h-5" aria-hidden="true" />;
  if (state.data.count === 0) {
    return (
      <a href="#recenze" className="text-sm text-stone underline-offset-4 hover:underline">
        Zatím bez hodnocení. Buďte první.
      </a>
    );
  }

  return (
    <a href="#recenze" className="inline-block">
      <Rating value={state.data.average} reviews={state.data.count} />
    </a>
  );
}
