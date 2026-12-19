import { test } from "node:test";
import assert from "node:assert/strict";
import { linkify } from "./linkify.ts";
import { slugify, topicIdOf } from "./slug.ts";

test("linkify turns urls into links and keeps trailing punctuation as text", () => {
  assert.deepEqual(linkify("bak: https://example.com/a?b=1, tamam."), [
    { type: "text", value: "bak: " },
    { type: "link", value: "https://example.com/a?b=1", href: "https://example.com/a?b=1" },
    { type: "text", value: ", tamam." },
  ]);
  assert.deepEqual(linkify("düz metin"), [{ type: "text", value: "düz metin" }]);
});

test("linkify never links script-like input or html", () => {
  const parts = linkify("<a href=javascript:alert(1)>x</a> javascript:alert(1)");
  assert.ok(parts.every((p) => p.type === "text"));
});

test("slugify transliterates Turkish and Russian", () => {
  assert.equal(slugify("Karma cilt için sabah rutini nasıl olmalı?"), "karma-cilt-icin-sabah-rutini-nasil-olmali");
  assert.equal(slugify("Как составить уход?"), "kak-sostavit-ukhod");
  assert.equal(slugify("???"), "konu");
  assert.equal(topicIdOf("karma-cilt-t002"), "t002");
});
