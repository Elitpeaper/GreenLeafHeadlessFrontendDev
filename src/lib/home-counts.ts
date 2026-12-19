import { getBrands, getCategories, getProducts } from "@/lib/products";

/** Real catalog numbers for the home page (K-358): counter band and the opening trailer share this one function. */
export interface HomeCounts {
  /** Sellable in Turkey. */
  trProducts: number;
  /** Every listed product. */
  products: number;
  /** Sub-categories that have at least one product (empty nodes are hidden, BILGI-MIMARISI §1.3). */
  categories: number;
  /** Brands that have at least one product. */
  brands: number;
}

export async function getHomeCounts(): Promise<HomeCounts> {
  const [page, categories, brands] = await Promise.all([getProducts({ pageSize: 1 }), getCategories(), getBrands()]);
  return {
    trProducts: page.facets.availability.tr,
    products: page.total,
    categories: categories.filter((c) => c.child !== null).length,
    brands: brands.length,
  };
}
