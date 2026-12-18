import { strict as assert } from "node:assert";
import { test } from "node:test";
import { minifyCss } from "../src/lib/minify.ts";
import { highlight } from "../src/scripts/search.ts";
import { label, money } from "../src/scripts/plans.ts";
import { basePathOf } from "../src/scripts/base-path.ts";

test("search highlight marks every case-insensitive match and escapes the rest", () => {
  assert.equal(highlight("Rtok <docs> rtok", "RTOK"), "<mark>Rtok</mark> &lt;docs&gt; <mark>rtok</mark>");
  assert.equal(highlight("a & b", "  "), "a &amp; b");
});

test("plan feature codes read as text", () => {
  assert.equal(label("team_sync"), "Team sync");
  assert.equal(label("max-devices"), "Max devices");
});

test("plan prices drop .00 for whole amounts", () => {
  assert.equal(money({ minor: 0, currency: "USD" }), "$0");
  assert.equal(money({ minor: 990, currency: "USD" }), "$9.90");
  assert.equal(money({ minor: 1000, currency: "USD" }), "$10");
  assert.equal(money({ minor: 500, currency: "JPY" }), "¥500");
});

test("minifyCss drops comments and whitespace but keeps strings and descendant colons", () => {
  assert.equal(minifyCss("a :hover {}"), "a :hover{}");
  assert.equal(minifyCss("a  >  b {\n  color: red ;\n  /* c */ content: \"x  y\";\n}\n"), 'a>b{color:red;content:"x  y"}');
});

test("basePathOf reads the SITE_BASE prefix from the bundle URL", () => {
  assert.equal(basePathOf("https://pyrlyn.dev/_assets/site.js"), "/");
  assert.equal(basePathOf("https://pyrlyn.dev/landing/_assets/site.js"), "/landing/");
  assert.equal(basePathOf("https://example.com/a/b/_assets/site.js"), "/a/b/");
  assert.equal(basePathOf("not a url"), "/");
});
