/**
 * Pages switched off for now. THE one switch: set a value to `true` and the page, its menu rows and every CTA
 * come back (no content was deleted). While `false`:
 *  - the route shows the "Çok yakında" panel and is noindex;
 *  - menu rows, header CTA, home doors and the hero CTA are passive text + "Çok yakında" (never links);
 *  - inline nudges that only lead there (product page, cart, finder, PV popover) are not rendered.
 * Isomorphic, no imports: safe in client components and node:test.
 */
const PAGE_ACTIVE: Readonly<Record<string, boolean>> = {
  // The site's own sign-up is live, so /uye-ol is open again. Set false to switch it off.
  "/uye-ol": true,
  "/pv-nedir": false,
};

/** True when `href` (hash/query ignored) targets a switched-off page. */
export function isPagePassive(href: string): boolean {
  return PAGE_ACTIVE[href.split(/[?#]/)[0]!] === false;
}
