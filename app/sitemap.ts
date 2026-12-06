import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/catalog";
import { getProducts } from "@/lib/catalog-data";
import { absoluteUrl } from "@/lib/site-url";

const STATIC_PAGES = ["/products", "/doprava-a-vraceni", "/velikostni-tabulka", "/obchodni-podminky", "/ochrana-osobnich-udaju", "/kontakt"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();

  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    ...STATIC_PAGES.map((path) => ({ url: absoluteUrl(path), changeFrequency: "monthly" as const, priority: 0.5 })),
    ...CATEGORIES.map((category) => ({ url: absoluteUrl(`/kategorie/${category.id}`), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((product) => ({ url: absoluteUrl(`/products/${product.slug}`), changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
