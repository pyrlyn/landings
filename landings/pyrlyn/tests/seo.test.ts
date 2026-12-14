import { strict as assert } from "node:assert";
import { test } from "node:test";
import { clip, documentationTitle, firstSentence, graph, plain, sourceCode, wordClip } from "../src/lib/seo.ts";

const SEO_TITLE_MAX = 60;

test("plain drops Markdown noise", () => {
  assert.equal(plain("Use [`rtok`](x) &amp; **ketch** &lt;now&gt; <!-- c -->"), "Use rtok & ketch <now>");
});

test("clip prefers a sentence end past halfway", () => {
  const text = "First sentence is here and fairly long. Second one goes on and on and on.";
  assert.equal(clip(text, 50), "First sentence is here and fairly long.");
  assert.equal(clip("  short  ", 50), "short");
});

test("clip and wordClip stay within the limit", () => {
  const text = "word ".repeat(80);
  for (const max of [20, 60, 155, 160]) {
    assert.ok(clip(text, max).length <= max);
    assert.ok(wordClip(text, max).length <= max);
    assert.ok(wordClip(text, max).endsWith("…"));
  }
});

test("firstSentence", () => {
  assert.equal(firstSentence("One. Two."), "One.");
  assert.equal(firstSentence("no end"), "");
});

test("documentation title fits sixty characters", () => {
  const long = "A very long documentation page title that keeps going and going";
  const t = documentationTitle(long, "Rtok", "ru/guide.md");
  assert.ok(t.length <= SEO_TITLE_MAX, t);
  assert.ok(t.endsWith(" · Rtok docs (ru)"), t);
  assert.equal(documentationTitle("Intro", "Rtok", null), "Intro · Rtok docs | Pyrlyn");
});

test("graph escapes script breakouts", () => {
  const g = graph([{ name: "</script><script>x" }]);
  assert.ok(!g.includes("</script>"));
  assert.ok(g.includes("\\u003c/script>"));
});

test("source code names a language only when the front matter does (#23)", () => {
  const base = { id: "stator", title: "Stator", repo: "https://github.com/pyrlyn/stator" };
  assert.equal("programmingLanguage" in sourceCode(base), false);
  assert.equal(sourceCode({ ...base, language: "TypeScript" }).programmingLanguage, "TypeScript");
  assert.equal(sourceCode({ ...base, language: "" }).programmingLanguage, undefined);
});
