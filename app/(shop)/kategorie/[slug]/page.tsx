import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ShopPage } from "@/components/shop/ShopPage";
import { ShopPageSkeleton } from "@/components/shop/Skeletons";
import { CATEGORIES, getCategory } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};

  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: `/kategorie/${category.id}` },
    openGraph: { title: category.name, description: category.description, url: `/kategorie/${category.id}` },
  };
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<ShopPageSkeleton />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: Props) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  return <ShopPage category={category} />;
}
