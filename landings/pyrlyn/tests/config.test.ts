import { strict as assert } from "node:assert";
import { test } from "node:test";
import { absFor, algoliaEnabled, configFromEnv, normalizeBase, urlFor } from "../src/lib/config.ts";

const cfg = (env: Record<string, string> = {}) => configFromEnv(env);

test("defaults", () => {
  const c = cfg();
  assert.equal(c.siteUrl, "https://pyrlyn.dev");
  assert.equal(c.base, "/");
  assert.equal(c.algoliaIndex, "pyrlyn");
  assert.equal(c.apiUrl, "");
  assert.equal(algoliaEnabled(c), false);
  assert.equal(c.deferAnalytics, true);
  assert.ok(c.gaMeasurementId.startsWith("G-"));
});

test("base is normalised to a leading and trailing slash", () => {
  const cases: [string, string][] = [["cv", "/cv/"], ["/cv", "/cv/"], ["/cv/", "/cv/"], ["", "/"], ["/", "/"], ["a/b", "/a/b/"]];
  for (const [raw, want] of cases) assert.equal(normalizeBase(raw), want, raw);
});

test("url and abs join base and path", () => {
  const c = cfg({ SITE_URL: "https://listepo.dev/", SITE_BASE: "/cv/" });
  assert.equal(urlFor(c), "/cv/");
  assert.equal(urlFor(c, "docs/"), "/cv/docs/");
  assert.equal(absFor(c, "/a/"), "https://listepo.dev/cv/a/");
  assert.equal(urlFor(cfg(), "/x/"), "/x/");
});

test("invalid ids and API URLs are dropped", () => {
  const c = cfg({ GA_MEASUREMENT_ID: "off", POSTHOG_KEY: "off", API_URL: "javascript:alert(1)" });
  assert.equal(c.gaMeasurementId, "");
  assert.equal(c.posthogKey, "");
  assert.equal(c.apiUrl, "");
  assert.equal(cfg({ API_URL: " https://api.pyrlyn.dev " }).apiUrl, "https://api.pyrlyn.dev");
});

test("PERF_DEFER_ANALYTICS=0 loads analytics at once", () => {
  assert.equal(cfg({ PERF_DEFER_ANALYTICS: "0" }).deferAnalytics, false);
});

test("base ignores surrounding whitespace like every other variable (#24)", () => {
  assert.equal(normalizeBase(" /cv/\n"), "/cv/");
  assert.equal(normalizeBase("  "), "/");
  assert.equal(cfg({ SITE_BASE: "\t/cv/\n" }).base, "/cv/");
  assert.equal(urlFor(cfg({ SITE_BASE: " /cv/\n" }), "/rtok/"), "/cv/rtok/");
});
