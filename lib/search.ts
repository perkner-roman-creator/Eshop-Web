import { CATEGORIES, type Product } from "@/lib/catalog";

export function normalizeText(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function haystack(product: Product): string {
  const category = CATEGORIES.find((c) => c.id === product.category)?.name ?? "";
  return normalizeText(
    [product.name, category, product.description, product.material, product.colors.map((c) => c.name).join(" ")].join(" "),
  );
}

// Každé slovo dotazu musí být obsaženo v názvu, kategorii, popisu, materiálu nebo barvách.
export function searchProducts(products: readonly Product[], query: string, limit = 8): Product[] {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  return products
    .filter((product) => {
      const text = haystack(product);
      return words.every((word) => text.includes(word));
    })
    .slice(0, limit);
}
