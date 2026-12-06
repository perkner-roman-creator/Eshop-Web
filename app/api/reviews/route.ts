import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { findProductBySlug } from "@/lib/catalog";
import { getProductsFresh } from "@/lib/catalog-data";
import { prisma } from "@/lib/prisma";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { reviewSchema } from "@/lib/schemas";

async function loadReviews(slug: string) {
  const where = { productSlug: slug, approved: true };
  const reviews = await prisma.review.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
    select: { id: true, author: true, rating: true, title: true, body: true, createdAt: true },
  });
  const aggregate = await prisma.review.aggregate({
    where,
    _avg: { rating: true },
    _count: { _all: true },
  });

  return { reviews, count: aggregate._count._all, average: aggregate._avg.rating ?? 0 };
}

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug") ?? "";
  if (!findProductBySlug(await getProductsFresh(), slug)) {
    return NextResponse.json({ error: "Produkt neexistuje." }, { status: 404 });
  }

  try {
    return NextResponse.json(await loadReviews(slug));
  } catch (error) {
    console.error("Load reviews error:", error);
    return NextResponse.json({ error: "Recenze se nepodařilo načíst." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (isRateLimited(`reviews:${clientIp(req)}`, 5)) {
    return NextResponse.json({ error: "Příliš mnoho pokusů. Zkuste to prosím za chvíli." }, { status: 429 });
  }

  const parsed = reviewSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Zkontrolujte prosím vyplněné údaje.", fields: z.flattenError(parsed.error).fieldErrors },
      { status: 400 },
    );
  }

  const { slug, author, rating, title, body } = parsed.data;
  if (!findProductBySlug(await getProductsFresh(), slug)) {
    return NextResponse.json({ error: "Produkt neexistuje." }, { status: 404 });
  }

  try {
    // Nová recenze čeká na schválení v administraci, proto se hned nezobrazí.
    await prisma.review.create({ data: { productSlug: slug, author, rating, title: title || null, body, approved: false } });
    return NextResponse.json(await loadReviews(slug), { status: 201 });
  } catch (error) {
    console.error("Create review error:", error);
    return NextResponse.json({ error: "Recenzi se nepodařilo uložit." }, { status: 500 });
  }
}
