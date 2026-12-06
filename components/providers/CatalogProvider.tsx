"use client";

import { createContext, useContext, useMemo } from "react";
import { filterByCategory, findProduct, findProductBySlug, getRelatedProducts, type CategoryId, type Product } from "@/lib/catalog";

interface Catalog {
  products: Product[];
  getProduct: (id: string) => Product | undefined;
  getProductBySlug: (slug: string) => Product | undefined;
  getProductsByCategory: (id: CategoryId) => Product[];
  getRelated: (product: Product, limit?: number) => Product[];
}

const CatalogContext = createContext<Product[]>([]);

export function CatalogProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  return <CatalogContext value={products}>{children}</CatalogContext>;
}

export function useCatalog(): Catalog {
  const products = useContext(CatalogContext);
  return useMemo(
    () => ({
      products,
      getProduct: (id) => findProduct(products, id),
      getProductBySlug: (slug) => findProductBySlug(products, slug),
      getProductsByCategory: (id) => filterByCategory(products, id),
      getRelated: (product, limit) => getRelatedProducts(products, product, limit),
    }),
    [products],
  );
}
