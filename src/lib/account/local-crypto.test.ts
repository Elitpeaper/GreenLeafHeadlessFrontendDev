import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, randomCode, verifyPassword } from "./local-crypto.ts";

test("hash round trip and wrong password", async () => {
  const rec = await hashPassword("correct horse battery", 1000);
  assert.equal(rec.iterations, 1000);
  assert.notEqual(rec.hash, "correct horse battery");
  assert.ok(await verifyPassword("correct horse battery", rec));
  assert.ok(!(await verifyPassword("correct horse batterx", rec)));
});

test("same password gets a different salt and hash", async () => {
  const a = await hashPassword("same-password-1", 1000);
  const b = await hashPassword("same-password-1", 1000);
  assert.notEqual(a.salt, b.salt);
  assert.notEqual(a.hash, b.hash);
});

test("randomCode is six digits", () => {
  for (let i = 0; i < 20; i++) assert.match(randomCode(), /^\d{6}$/);
});
