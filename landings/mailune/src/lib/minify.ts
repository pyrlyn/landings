// Conservative CSS minifier: comments, whitespace runs, spaces around braces/semicolons/commas.
// Strings are copied as written.

const NO_SPACE_AFTER = "{};,>:";
const NO_SPACE_BEFORE = "{};,>!";
const PUNCT = "{};,";

export function minifyCss(css: string): string {
  let out = "";
  let i = 0;
  let quote: string | null = null;
  const isWs = (c: string | undefined) => c !== undefined && /\s/.test(c);
  while (i < css.length) {
    const c = css[i];
    if (quote !== null) {
      out += c;
      if (c === "\\" && i + 1 < css.length) { out += css[i + 1]; i += 2; continue; }
      if (c === quote) quote = null;
      i++;
      continue;
    }
    if (c === '"' || c === "'") { quote = c; out += c; i++; continue; }
    if (c === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end < 0 ? css.length : end + 2;
      continue;
    }
    if (isWs(c)) {
      while (i < css.length && isWs(css[i])) i++;
      const prev = out[out.length - 1];
      const next = css[i];
      if (prev !== undefined && next !== undefined && !NO_SPACE_AFTER.includes(prev) && !NO_SPACE_BEFORE.includes(next)) out += " ";
      continue;
    }
    if (PUNCT.includes(c) && out.endsWith(" ")) out = out.slice(0, -1);
    if (c === "}" && out.endsWith(";")) out = out.slice(0, -1);
    out += c;
    i++;
  }
  return out.trim();
}
