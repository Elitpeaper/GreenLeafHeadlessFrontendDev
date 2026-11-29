import { ProductCard } from "@/components/product/ProductCard";
import type { ProductSummary } from "@/lib/products";

/** Same grid markup as the server-rendered first tab (TabbedShowcase). Loaded lazily by DeferredCards. */
export default function DeferredGrid({ products }: { products: ProductSummary[] }) {
  return (
    <ul className="grid grid-cols-2 gap-grid-gap lg:grid-cols-4 max-md:[&>li:nth-child(n+5)]:hidden">
      {products.slice(0, 8).map((p) => (
        <li key={p.id} data-motion="M-9">
          <ProductCard product={p} surface="plate" />
        </li>
      ))}
    </ul>
  );
}
