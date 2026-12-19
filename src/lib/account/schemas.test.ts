import { test } from "node:test";
import assert from "node:assert/strict";
import { addressSchema, normalizeEmail, passwordMatchesEmail, registerSchema, replySchema, topicSchema, validate } from "./schemas.ts";

const good = { email: " Ayse@Example.com ", password: "longenough1", firstName: "Ayşe", lastName: "Yılmaz", displayName: "yaprak.sever" };

test("register accepts valid input and trims", () => {
  const r = validate(registerSchema, good);
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.value.email, "Ayse@Example.com");
});

test("register reports one code per field", () => {
  const r = validate(registerSchema, { ...good, email: "nope", password: "short", firstName: "", displayName: "ab" });
  assert.ok(!r.ok);
  if (!r.ok) assert.deepEqual(r.errors, { email: "email", password: "short", firstName: "required", displayName: "short" });
});

test("names accept Turkish and Cyrillic letters, reject digits and symbols", () => {
  for (const n of ["Şükrü", "Ольга", "Jean-Luc"]) assert.ok(validate(registerSchema, { ...good, firstName: n }).ok, n);
  for (const n of ["A1", "<b>x</b>"]) assert.ok(!validate(registerSchema, { ...good, firstName: n }).ok, n);
});

test("password vs e-mail and e-mail normalisation", () => {
  assert.ok(passwordMatchesEmail("A@b.co", "a@b.co"));
  assert.ok(!passwordMatchesEmail("another-one", "a@b.co"));
  assert.equal(normalizeEmail(" A@B.CO "), "a@b.co");
});

test("address and forum bodies", () => {
  assert.ok(!validate(addressSchema, { label: "Ev", fullName: "A B", phone: "123", province: "İstanbul", district: "Kadıköy", line1: "x" }).ok);
  assert.ok(validate(addressSchema, { label: "Ev", fullName: "A B", phone: "0531 526 23 37", province: "İstanbul", district: "Kadıköy", line1: "Örnek Sk. 1" }).ok);
  assert.ok(!validate(topicSchema, { title: "kısa", body: "x".repeat(30) }).ok);
  assert.ok(validate(topicSchema, { title: "Yeterince uzun bir başlık", body: "x".repeat(30) }).ok);
  assert.ok(!validate(replySchema, { body: "a" }).ok);
});
