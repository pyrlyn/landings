// Guards for HTML that comes from synced Markdown (product READMEs and docs/ folders).


/** Raw tags kept as HTML; everything else is shown as text. */
const SAFE_TAGS = new Set(["br", "kbd", "sub", "sup", "details", "summary", "b", "i", "em", "strong", "code"]);

/**
 * Raw HTML inside Markdown. Placeholders such as `<name>` or `<id>` written outside backticks
 * would otherwise become unknown elements: the text vanishes and the unclosed element breaks
 * the page structure. Comments are dropped; allowlisted tags pass only without attributes
 * (bar a bare `open` on <details>).
 */
export function safeHtml(raw: string): string {
  return raw
    .replace(/<!--[\s\S]*?(?:-->|$)/g, "")
    // Named anchors (`<a name="x"></a>`, as protoc-gen-doc writes them) become empty id targets.
    .replace(/<a\s+name="([A-Za-z0-9_.:-]+)"\s*\/?>(\s*<\/a>)?/g, "\u0001$1\u0002")
    .replace(/^<\/a>$/, "")
    .replace(/<\/?([A-Za-z][\w-]*)([^<>]*)>|[<>]/g, (m, name?: string, attrs?: string) =>
      name && SAFE_TAGS.has(name.toLowerCase()) && /^(\s+open)?\s*\/?$/i.test(attrs ?? "") ? m.toLowerCase() : esc(m),
    )
    .replace(/\u0001([A-Za-z0-9_.:-]+)\u0002/g, '<span id="$1"></span>');
}

/** Link and image targets: drop script-capable schemes (javascript:, vbscript:, data:). */
export function safeHref(href: string): string {
  const scheme = href.replace(/[\u0000-\u0020]/g, "").match(/^([a-z][a-z0-9+.-]*):/i)?.[1]?.toLowerCase();
  return scheme && !["http", "https", "mailto"].includes(scheme) ? "#" : href;
}

/** Attribute/text escape (& < > " only), the site's own `esc`. */
export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A JS string literal that is safe inside an inline <script>. */
export const jsString = (s: string) => JSON.stringify(s).replace(/</g, "\\u003c");

const NAMED_ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };

/**
 * Plain text of rendered inline HTML: tags dropped, character references decoded once, so the text
 * can be escaped again for an attribute without turning `&#39;` into `&amp;#39;`.
 */
export function textOf(markup: string): string {
  return markup
    .replace(/<[^>]+>/g, "")
    .replace(/&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (m, ref: string) => {
      if (ref[0] !== "#") return NAMED_ENTITIES[ref] ?? m;
      const hex = ref[1] === "x" || ref[1] === "X";
      const code = parseInt(ref.slice(hex ? 2 : 1), hex ? 16 : 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : m;
    });
}
