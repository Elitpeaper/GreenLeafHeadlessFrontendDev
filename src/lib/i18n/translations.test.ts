import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { localizeHref, stripLocale } from "./config.ts";
import { localizeVolume } from "./volume.ts";

/** K-321: a missing translation must fail here, not show up as a raw key or a Turkish sentence on an /en or /ru page. */
const root = path.resolve(import.meta.dirname, "../../..");
const json = <T>(p: string): T => JSON.parse(fs.readFileSync(path.join(root, p), "utf8")) as T;
type Dict = Record<string, unknown>;
const OTHERS = ["en", "ru"] as const;

const tr: Dict = { ...json<Dict>("src/lib/ui-text/pending.tr.json"), ...json<Dict>("data/content/ui.tr.json") };

/** Key families built at run time (t(`finder.level.${x}`)). */
const DYNAMIC = [
  "about.switch.", "about.us.facts.", "account.", "auth.", "forum.", "member.", "certificates.badge.", "certificates.desc.", "certificates.full.", "collection.",
  "finder.concern.", "finder.level.", "finder.routineStep.", "finder.skinType.", "finder.typePage.", "legal.title.",
  "siteNav.", "why.",
];

function source(dir: string): string {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .map((e) => {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) return source(p);
      return /\.tsx?$/.test(e.name) && !e.name.endsWith(".test.ts") ? fs.readFileSync(p, "utf8") : "";
    })
    .join("\n");
}

const base = (k: string) => k.replace(/_(one|few|many|other)$/, "");
const placeholders = (v: unknown) => [...new Set([...JSON.stringify(v).matchAll(/\{(\w+)\}/g)].map((m) => m[1]!))].filter((p) => p !== "count").sort();

test("every UI text in use is translated, with the same placeholders", () => {
  const literals = new Set([...source(path.join(root, "src")).matchAll(/["'`]([a-zA-Z][\w-]*(?:\.[\w-]+)+)["'`]/g)].map((m) => m[1]!));
  const used = Object.keys(tr).filter((k) => !k.startsWith("_") && (literals.has(k) || literals.has(base(k)) || DYNAMIC.some((d) => k.startsWith(d))));
  assert.ok(used.length > 600, "key scan found too few keys");
  for (const l of OTHERS) {
    const d = json<Dict>(`data/content/ui.${l}.json`);
    assert.deepEqual(used.filter((k) => !(k in d)), [], `ui.${l}.json: missing`);
    assert.deepEqual(Object.keys(d).filter((k) => !(k in tr) && !(`${base(k)}_other` in tr)), [], `ui.${l}.json: unknown keys`);
    for (const k of used) assert.deepEqual(placeholders(d[k]), placeholders(tr[k]), `ui.${l}.json: placeholders of ${k}`);
  }
});

test("Russian plurals have every form", () => {
  const ru = json<Dict>("data/content/ui.ru.json");
  for (const k of Object.keys(ru).filter((x) => x.endsWith("_other"))) {
    for (const form of ["one", "few", "many"]) assert.ok(`${base(k)}_${form}` in ru, `${base(k)}_${form}`);
  }
});

test("categories and image descriptions are translated", () => {
  const categories = json<{ consumer: { slug: string }[] }>("data/categories.json").consumer.map((c) => c.slug);
  const slots = Object.keys(json<{ slots: Dict }>("data/content/stock-images.json").slots);
  for (const l of OTHERS) {
    const d = json<{ categories: Dict; images: Dict }>(`data/content/catalog.${l}.json`);
    assert.deepEqual(categories.filter((s) => !d.categories[s]), [], `${l}: categories`);
    assert.deepEqual(slots.filter((s) => !d.images[s]), [], `${l}: images`);
  }
});

test("posts and questions are translated, with the same markup and links", () => {
  const tags = (html: string) => (html.match(/<\w+/g) ?? []).join("");
  const links = (s = "") => [...s.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]).join();
  type Faq = { categories: { key: string; items: { id: string; a: string; aPassive?: string }[] }[] };
  const items = (f: Faq) => f.categories.flatMap((c) => c.items);
  /** K-322: not true for Russian product texts, so the question is left out on purpose. */
  const OMITTED: Record<string, string[]> = { en: [], ru: ["urunler-kozmetik-dil"] };
  const posts = json<{ slug: string; body_html: string; cover: unknown }[]>("data/content/blog.json");
  const faq = items(json<Faq>("data/content/sss.tr.json"));
  for (const l of OTHERS) {
    const d = json<Record<string, { title: string; body_html: string; coverAlt: string }>>(`data/content/blog.${l}.json`);
    for (const p of posts) {
      assert.ok(d[p.slug]?.title, `${l}: post ${p.slug}`);
      assert.equal(tags(d[p.slug]!.body_html), tags(p.body_html), `${l}: markup of ${p.slug}`);
      if (p.cover) assert.ok(d[p.slug]!.coverAlt, `${l}: coverAlt of ${p.slug}`);
    }
    const byId = new Map(items(json<Faq>(`data/content/sss.${l}.json`)).map((i) => [i.id, i]));
    for (const q of faq.filter((i) => !OMITTED[l]!.includes(i.id))) {
      const x = byId.get(q.id);
      assert.ok(x, `${l}: question ${q.id}`);
      assert.equal(links(x.a), links(q.a), `${l}: links of ${q.id}`);
      assert.equal(!!x.aPassive, !!q.aPassive, `${l}: aPassive of ${q.id}`);
    }
  }
});

test("products on sale are translated; every Russian product has a readable title", () => {
  type P = { id: string; availability: string; title_ru: string | null };
  const products = json<P[]>("data/products.json");
  const overlay = { en: json<Record<string, { t: string }>>("data/content/products.en.json"), ru: json<Record<string, { t: string }>>("data/content/products.ru.json") };
  const onSale = products.filter((p) => p.availability === "tr");
  for (const l of OTHERS) assert.deepEqual(onSale.filter((p) => !overlay[l][p.id]?.t).map((p) => p.id), [], `products.${l}.json`);
  assert.deepEqual(products.filter((p) => !overlay.ru[p.id]?.t && (!p.title_ru || /\?{2,}/.test(p.title_ru))).map((p) => p.id), [], "unreadable title_ru needs an overlay");
  const ids = new Set(products.map((p) => p.id));
  for (const l of OTHERS) assert.deepEqual(Object.keys(overlay[l]).filter((id) => !ids.has(id)), [], `products.${l}.json: unknown ids`);
});

test("href helpers", () => {
  assert.equal(localizeHref("tr", "/urunler"), "/urunler");
  assert.equal(localizeHref("en", "/"), "/en");
  assert.equal(localizeHref("en", "/?sepet=ac"), "/en?sepet=ac");
  assert.equal(localizeHref("ru", "/urunler?x=1#a"), "/ru/urunler?x=1#a");
  assert.equal(localizeHref("ru", "/ru/urunler"), "/ru/urunler");
  for (const h of ["#galeri", "https://x.com/a", "//x.com", "mailto:a@b.c"]) assert.equal(localizeHref("en", h), h);
  assert.equal(stripLocale("/en"), "/");
  assert.equal(stripLocale("/tr/urun/x"), "/urun/x");
  assert.equal(stripLocale("/urunler"), "/urunler");
});

test("volumes", () => {
  assert.equal(localizeVolume("tr", "1,25 kg"), "1,25 kg");
  assert.equal(localizeVolume("en", "1,25 kg"), "1.25 kg");
  assert.equal(localizeVolume("ru", "450 ml"), "450 мл");
  assert.equal(localizeVolume("ru", "100 g"), "100 г");
});
