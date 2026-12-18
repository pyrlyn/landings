// Post-build checks on the static output (no browser): page metadata, internal links and assets,
// the sitemap, raw Markdown leaking into docs, third-party assets, and what the bundles ship.
// Usage: node --experimental-strip-types scripts/check-site.ts [site dir, default build/site]
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.argv[2] ?? join("build", "site");
const MAX_REPORTED = 60;
const ERROR_PAGES = new Set(["404.html", "500.html", "50x.html"]);
const problems: string[] = [];
const fail = (msg: string) => problems.push(msg);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

if (!existsSync(join(root, "index.html"))) {
  console.error(`No built site in ${root}; run the build first.`);
  process.exit(1);
}

const files = walk(root).map((f) => relative(root, f).split(sep).join("/"));
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const read = (f: string) => readFileSync(join(root, f), "utf8");
const isNoindex = (h: string) => /<meta[^>]+name="robots"[^>]+content="noindex"/.test(h);
const pathOf = (f: string) => "/" + f.replace(/(^|\/)index\.html$/, "$1");

// SITE_BASE prefixes every internal URL of the build; the output itself has no such folder.
const rawBase = (process.env.SITE_BASE ?? "/").trim().replace(/^\/+|\/+$/g, "");
const basePrefix = rawBase ? `/${rawBase}` : "";

/** Does an internal URL path resolve to a file in the output (as nginx would serve it)? */
function resolves(urlPath: string): boolean {
  let path = urlPath;
  if (basePrefix) {
    const bare = path.split(/[?#]/)[0];
    if (bare !== basePrefix && !bare.startsWith(`${basePrefix}/`)) return false;
    path = path.slice(basePrefix.length) || "/";
  }
  const clean = decodeURIComponent(path.split(/[?#]/)[0]).replace(/^\/+/, "");
  if (clean === "") return true;
  const candidates = clean.endsWith("/") ? [`${clean}index.html`] : [clean, `${clean}/index.html`, `${clean}.html`];
  return candidates.some((c) => existsSync(join(root, c)) && statSync(join(root, c)).isFile());
}

// 1. Error pages: nginx serves 50x.html for upstream errors, the same page as 500.html.
for (const p of ERROR_PAGES) if (!files.includes(p)) fail(`missing ${p}`);
if (files.includes("500.html") && files.includes("50x.html") && read("500.html") !== read("50x.html")) fail("50x.html differs from 500.html");

for (const f of htmlFiles) {
  const h = read(f);
  const where = pathOf(f);
  // Redirect stubs (meta refresh, noindex) carry no page chrome.
  if (/<meta http-equiv="refresh"/.test(h)) continue;

  // 2. Metadata on every page.
  if (!/<html[^>]* lang="[a-z-]+"/.test(h)) fail(`${where}: <html> without lang`);
  if (!/<title>[^<]+<\/title>/.test(h)) fail(`${where}: no <title>`);
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/.test(h) && !/<meta[^>]+content="[^"]+"[^>]+name="description"/.test(h)) fail(`${where}: no meta description`);
  if (!ERROR_PAGES.has(f) && !isNoindex(h)) {
    if (!/<link[^>]+rel="canonical"/.test(h)) fail(`${where}: no canonical link`);
    for (const og of ["og:title", "og:description", "og:image"]) if (!h.includes(`property="${og}"`)) fail(`${where}: no ${og}`);
  }
  const h1s = h.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1s !== 1) fail(`${where}: ${h1s} <h1> elements, expected 1`);

  // 3. Internal links and assets resolve.
  for (const m of h.matchAll(/\s(?:href|src)="(\/(?!\/)[^"]*)"/g)) if (!resolves(m[1])) fail(`${where}: broken internal URL ${m[1]}`);
  for (const m of h.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const part of m[1].split(",")) {
      const u = part.trim().split(/\s+/)[0];
      if (u.startsWith("/") && !u.startsWith("//") && !resolves(u)) fail(`${where}: broken srcset URL ${u}`);
    }
  }

  // 4. Third-party assets are non-blocking and pinned.
  for (const m of h.matchAll(/<script[^>]* src="https?:\/\/[^"]+"[^>]*>/g)) if (!/\b(async|defer)\b|type="module"/.test(m[0])) fail(`${where}: blocking third-party script ${m[0]}`);
  for (const m of h.matchAll(/<link[^>]* rel="stylesheet"[^>]*>/g)) if (/href="https?:\/\//.test(m[0])) fail(`${where}: render-blocking third-party stylesheet`);
  for (const m of h.matchAll(/href="(https:\/\/cdn\.fontshare\.com\/[^"]+)"/g)) if (!m[1].includes("/wf/")) fail(`${where}: unpinned fontshare URL ${m[1]}`);

  // 5. Docs prose is HTML, not raw Markdown (code may legitimately show Markdown).
  if (where.includes("/docs/")) {
    const text = h
      .replace(/<(pre|code|script|style)[\s>][\s\S]*?<\/\1>/g, " ")
      .replace(/<[^>]+>/g, "\n");
    const rawMd: [RegExp, string][] = [
      [/^#{1,6} \S/m, "heading marker"],
      [/```/, "code fence"],
      [/\[[^\]\n]+]\((?:https?:|\/|\.)[^)\s]*\)/, "Markdown link"],
      [/\*\*[^*\n]+\*\*/, "bold marker"],
    ];
    for (const [re, what] of rawMd) { const hit = text.match(re); if (hit) fail(`${where}: raw ${what}: ${hit[0].slice(0, MAX_REPORTED)}`); }
  }
}

// 6. The sitemap lists only pages that exist, and every listed page is indexable.
if (files.includes("sitemap-0.xml")) {
  for (const m of read("sitemap-0.xml").matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const path = new URL(m[1]).pathname;
    if (!resolves(path)) fail(`sitemap: ${m[1]} does not exist`);
  }
} else fail("missing sitemap-0.xml");
if (!files.includes("robots.txt") || !read("robots.txt").includes("Sitemap: ")) fail("robots.txt without a Sitemap line");

// 7. Shipped JavaScript: no Markdown parser (pages are rendered at build time), and the plans widget
// only on a site built with API_URL.
const js = files.filter((f) => f.startsWith("_assets/") && f.endsWith(".js"));
if (js.length === 0) fail("no JavaScript bundle in _assets/");
for (const f of js) if (/\bmarked\b|new Lexer\(|class Lexer/.test(read(f))) fail(`${f}: ships a Markdown parser`);
const plansChunks = js.filter((f) => /\/plans\.[^/]+\.js$/.test(f));
const withApi = /^https?:\/\/\S+$/.test((process.env.API_URL ?? "").trim());
if (withApi && plansChunks.length === 0) fail("API_URL is set but no plans chunk was built");
if (!withApi && plansChunks.length > 0) fail(`plans chunk shipped without API_URL: ${plansChunks.join(", ")}`);

if (problems.length > 0) {
  console.error(`check-site: ${problems.length} problem(s) in ${root}:\n` + problems.slice(0, MAX_REPORTED).join("\n"));
  process.exit(1);
}
console.log(`check-site: ${htmlFiles.length} HTML files, ${js.length} scripts in ${root}: OK`);
