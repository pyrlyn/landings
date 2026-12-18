import { strict as assert } from "node:assert";
import { test } from "node:test";
import { esc, jsString, safeHref, safeHtml, textOf } from "../src/lib/html.ts";

test("keeps allow-listed tags without attributes", () => {
  assert.equal(safeHtml("<KBD>Ctrl</KBD><br/><details open><summary>s</summary></details>"), "<kbd>Ctrl</kbd><br/><details open><summary>s</summary></details>");
});

test("escapes unknown tags and allow-listed tags with attributes", () => {
  assert.equal(safeHtml("<script>x</script>"), "&lt;script&gt;x&lt;/script&gt;");
  assert.equal(safeHtml('<b onclick="x()">'), "&lt;b onclick=&quot;x()&quot;&gt;");
  assert.equal(safeHtml("<img src=x onerror=alert(1)>"), "&lt;img src=x onerror=alert(1)&gt;");
});

test("drops comments, including an unterminated one", () => {
  assert.equal(safeHtml("a<!-- hidden -->b"), "ab");
  assert.equal(safeHtml("a<!-- never closed <script>"), "a");
});

test("turns named anchors into span targets", () => {
  assert.equal(safeHtml('<a name="top"></a>'), '<span id="top"></span>');
  assert.equal(safeHtml("</a>"), "");
});

test("escapes stray angle brackets", () => {
  assert.equal(safeHtml("1 < 2 > 0"), "1 &lt; 2 &gt; 0");
});

test("href keeps web, mail and relative targets", () => {
  for (const h of ["https://pyrlyn.dev", "HTTP://x", "mailto:a@b.c", "./guide.md", "#install", "/docs/"]) assert.equal(safeHref(h), h);
});

test("href drops script-capable schemes, even when obfuscated", () => {
  for (const h of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", " javascript:alert(1)", "java\tscript:alert(1)", "java\u0000script:x", "vbscript:x", "data:text/html,<script>x</script>", "file:///etc/passwd"]) {
    assert.equal(safeHref(h), "#", JSON.stringify(h));
  }
});

test("esc and jsString", () => {
  assert.equal(esc('<a href="x">&</a>'), "&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
  assert.equal(jsString("</script>"), '"\\u003c/script>"');
});

test("textOf drops tags and decodes character references once", () => {
  assert.equal(textOf("Reproduce one machine&#39;s tools on <code>another</code>:"), "Reproduce one machine's tools on another:");
  assert.equal(textOf("a &amp;amp; b &amp; c"), "a &amp; b & c");
  assert.equal(textOf("&lt;x&gt; &quot;q&quot; &#x41; &unknown;"), "<x> \"q\" A &unknown;");
});
