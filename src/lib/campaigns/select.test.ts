import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { canSeeDetails, countdownParts, getActiveCampaigns } from "./select.ts";

const card = (over: Record<string, unknown>) => ({
  id: "x", audience: "all" as const, startsAt: "2026-12-01T00:00:00+03:00", endsAt: null as string | null, priority: 1,
  eyebrow: null, title: "t", teaser: null, body: null, media: null, theme: "brand" as const,
  cta: { label: "l", href: "/urunler" }, productCodes: [], showCountdown: false, ...over,
});
const at = (iso: string) => Date.parse(iso);

test("only running campaigns, priority first, locked cards stay", () => {
  const cards = [
    card({ id: "low", priority: 1 }),
    card({ id: "high", priority: 9, audience: "members" }),
    card({ id: "future", startsAt: "2027-01-01T00:00:00+03:00" }),
    card({ id: "ended", endsAt: "2026-12-10T00:00:00+03:00" }),
  ];
  const out = getActiveCampaigns(cards, { now: at("2026-12-18T12:00:00+03:00"), viewer: { level: "guest" } });
  assert.deepEqual(out.map((c) => c.id), ["high", "low"]);
});

test("end is exclusive, start is inclusive", () => {
  const c = card({ endsAt: "2026-12-31T23:59:00+03:00" });
  assert.equal(getActiveCampaigns([c], { now: at("2026-12-01T00:00:00+03:00"), viewer: { level: "guest" } }).length, 1);
  assert.equal(getActiveCampaigns([c], { now: at("2026-12-31T23:59:00+03:00"), viewer: { level: "guest" } }).length, 0);
});

test("countdown only for a real end within 14 days", () => {
  const c = card({ endsAt: "2026-12-31T23:59:00+03:00", showCountdown: true });
  assert.deepEqual(countdownParts(c, at("2026-12-30T22:00:00+03:00")), { days: 1, hours: 1, minutes: 59 });
  assert.equal(countdownParts(c, at("2026-12-10T00:00:00+03:00")), null); // > 14 days
  assert.equal(countdownParts(c, at("2027-01-01T00:00:00+03:00")), null); // ended
  assert.equal(countdownParts({ ...c, showCountdown: false }, at("2026-12-30T00:00:00+03:00")), null);
  assert.equal(countdownParts({ ...c, endsAt: null }, at("2026-12-30T00:00:00+03:00")), null);
});

test("member details by level", () => {
  assert.equal(canSeeDetails("all", "guest"), true);
  assert.equal(canSeeDetails("members", "guest"), false);
  assert.equal(canSeeDetails("members", "site"), true);
  assert.equal(canSeeDetails("greenleaf", "site"), false);
  assert.equal(canSeeDetails("greenleaf", "greenleaf"), true);
});

test("example campaign files agree across languages and never use an empty link", () => {
  const root = path.resolve(import.meta.dirname, "../../..");
  const read = (l: string) => JSON.parse(fs.readFileSync(path.join(root, `data/content/campaigns.${l}.json`), "utf8")).campaigns as Array<{ id: string; audience: string; startsAt: string; endsAt: string | null; priority: number; target: unknown; cta: { href: string } }>;
  const tr = read("tr");
  assert.ok(tr.length >= 3);
  for (const l of ["en", "ru"]) {
    const d = read(l);
    assert.deepEqual(d.map((c) => [c.id, c.audience, c.startsAt, c.endsAt, c.priority, JSON.stringify(c.target), c.cta.href]), tr.map((c) => [c.id, c.audience, c.startsAt, c.endsAt, c.priority, JSON.stringify(c.target), c.cta.href]));
  }
  for (const c of tr) assert.ok(c.cta.href.startsWith("/") && c.cta.href.length > 1, `${c.id}: cta href`);
});
