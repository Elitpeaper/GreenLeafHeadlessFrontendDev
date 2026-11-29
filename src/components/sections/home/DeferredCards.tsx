"use client";

import dynamic from "next/dynamic";
import type { ProductSummary } from "@/lib/products";
import { ArrowLink } from "../parts";

/**
 * K-295: the cards of a Vitrin 2 tab that is not open on first paint. They are rendered on the client only once the tab is
 * opened or warmed (Tabs), from plain product data, so the page's first HTML does not carry 3 extra hidden grids.
 * The card chunk is lazy: it is not first-load JS.
 */
const Grid = dynamic(() => import("./DeferredGrid"), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="min-h-[24rem]" />,
});

export function DeferredCards({ products, href, linkLabel }: { products: ProductSummary[]; href: string; linkLabel: string }) {
  return (
    <>
      <Grid products={products} />
      <div className="mt-8 text-center">
        <ArrowLink href={href}>{linkLabel}</ArrowLink>
      </div>
    </>
  );
}
