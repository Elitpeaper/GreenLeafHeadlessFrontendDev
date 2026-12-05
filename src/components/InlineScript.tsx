"use client";

/**
 * Inline script that runs while the server HTML is parsed (before first paint).
 * A script React creates in the browser never runs, and React warns about it in development — e.g. on 404 pages, which
 * Next.js renders in the browser. There it becomes inert text instead (Next.js guide "Preventing flash before
 * hydration"). Must stay a Client Component: from a Server Component the type would be fixed to the server's value.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
