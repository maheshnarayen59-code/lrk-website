/** Shape of the live catalogue, shared by server pages and browser components. */
import type { Product } from "@/data/products";
import type { CategoryOverrides } from "@/lib/admin-catalogue";
import type { ProductPrice } from "@/lib/pricing";

export type CatalogueData = {
  products: Product[];
  prices: Record<string, ProductPrice>;
  samplePricing: boolean;
  categoryImages: CategoryOverrides;
};
