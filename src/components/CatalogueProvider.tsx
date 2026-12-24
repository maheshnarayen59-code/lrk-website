"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { withCategoryImages, type Category } from "@/data/categories";
import type { CatalogueData } from "@/lib/catalogue-data";

type LiveCatalogue = CatalogueData & { categories: Category[] };

const CatalogueContext = createContext<LiveCatalogue | null>(null);

export function CatalogueProvider({ data, children }: { data: CatalogueData; children: ReactNode }) {
  const value = useMemo(
    () => ({ ...data, categories: withCategoryImages(data.categoryImages) }),
    [data],
  );
  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue(): LiveCatalogue {
  const value = useContext(CatalogueContext);
  if (!value) throw new Error("useCatalogue needs a CatalogueProvider.");
  return value;
}
