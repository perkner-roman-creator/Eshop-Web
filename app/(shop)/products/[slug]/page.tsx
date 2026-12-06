import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductView } from "@/components/shop/ProductView";
import { RecentlyViewed } from "@/components/shop/RecentlyViewed";
import { ReviewsSection } from "@/components/reviews/ReviewsSection";
import { ProductPageSkeleton } from "@/components/shop/Skeletons";
import { findProductBySlug, getCategory, getRelatedProducts, totalStock } from "@/lib/catalog";
import { getProducts } from "@/lib/catalog-data";
import { SITE } from "@/lib/site";
import { absoluteUrl, jsonLd } from "@/lib/site-url";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = findProductBySlug(await getProducts(), slug);
  if (!product) return {};

  const url = `/products/${product.slug}`;
  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title: product.name,
      description: product.description,
      url,
      siteName: SITE.name,
      locale: "cs_CZ",
      images: [{ url: product.image, alt: product.name }],
    },
    twitter: { card: "summary_large_image", title: product.name, description: product.description, images: [product.image] },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
      <Suspense fallback={<ProductPageSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </div>
  );
}

async function ProductContent({ params }: Props) {
  const { slug } = await params;
  const products = await getProducts();
  const product = findProductBySlug(products, slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const related = getRelatedProducts(products, product);
  const inStock = (totalStock(product) ?? 1) > 0;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.id,
    image: absoluteUrl(product.image),
    category: category?.name,
    material: product.material,
    brand: { "@type": "Brand", name: SITE.name },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/products/${product.slug}`),
      priceCurrency: "CZK",
      price: product.price,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />

      <nav aria-label="Drobečková navigace" className="mb-8 text-sm text-stone">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="transition hover:text-ink">
              Domů
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/kategorie/${product.category}`} className="transition hover:text-ink">
              {category?.name}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-ink" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <ProductView key={product.id} product={product} />

      <ReviewsSection key={`reviews-${product.id}`} slug={product.slug} />

      <section className="mt-24" aria-labelledby="related-heading">
        <h2 id="related-heading" className="font-display text-3xl tracking-tight sm:text-4xl">
          Mohlo by se vám líbit
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      <RecentlyViewed excludeId={product.id} />
    </>
  );
}
