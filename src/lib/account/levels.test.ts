import { test } from "node:test";
import assert from "node:assert/strict";
import { canUseMemberPrice, membershipLevelOf, safeReturnTo } from "./levels.ts";

const link = (status: "none" | "pending" | "approved" | "rejected") => ({ greenleaf: { status, memberNo: null, requestedAt: null, decidedAt: null } });

test("membershipLevelOf: only an approved Greenleaf link is greenleaf", () => {
  assert.equal(membershipLevelOf(link("approved")), "greenleaf");
  for (const s of ["none", "pending", "rejected"] as const) assert.equal(membershipLevelOf(link(s)), "site");
});

test("canUseMemberPrice follows the audience switch (S-074a)", () => {
  assert.equal(canUseMemberPrice("guest", "site"), false);
  assert.equal(canUseMemberPrice("site", "site"), true);
  assert.equal(canUseMemberPrice("greenleaf", "site"), true);
  assert.equal(canUseMemberPrice("site", "greenleaf"), false);
  assert.equal(canUseMemberPrice("greenleaf", "greenleaf"), true);
});

test("safeReturnTo accepts internal paths only", () => {
  assert.equal(safeReturnTo("/hesap/profil"), "/hesap/profil");
  assert.equal(safeReturnTo("/forum/genel?sayfa=2#x"), "/forum/genel?sayfa=2#x");
  for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "evil", "", null, undefined, "/a\nb", "/giris", "/en/uye-ol?x=1", "/sifre-yenile"]) {
    assert.equal(safeReturnTo(bad as string), "/hesap", String(bad));
  }
  assert.equal(safeReturnTo("//x", "/"), "/");
});
