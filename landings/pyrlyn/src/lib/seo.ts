// SEO helpers: meta text and schema.org JSON-LD nodes. Every value comes from the site's content;
// nothing invents ratings, reviews or prices. The only offer is the free edition ($0).
import { abs, CFG, standaloneSites } from "./config.ts";
import type { Project } from "./catalog.ts";
import { BRAND } from "./site.ts";

/** Longest <title> before it is clipped. */
const TITLE_MAX = 60;
/** Longest meta description. */
const DESCRIPTION_MAX = 155;
/** schema.org TechArticle headline limit. */
const HEADLINE_MAX = 110;
/** Shortest own summary that stands alone as a description. */
const SUMMARY_MIN = 50;
/** A sentence end must be at least this far into the clip to cut there. */
const SENTENCE_CUT_RATIO = 0.5;
const CLIP_DEFAULT = 160;

export type JsonLd = Record<string, unknown>;

export const homeUrl = () => abs("/");
export const orgId = () => `${abs("/")}#organization`;
export const websiteId = () => `${abs("/")}#website`;
export const appId = (slug: string) => `${abs(`/${slug}/`)}#software`;

export const organization = (): JsonLd => ({
  "@type": "Organization",
  "@id": orgId(),
  name: "Pyrlyn",
  url: homeUrl(),
  logo: abs("/pyrlyn/pyrlyn-mark-on-dark-1000.png"),
  sameAs: ["https://github.com/pyrlyn"],
});

export const website = (description: string): JsonLd => ({
  "@type": "WebSite",
  "@id": websiteId(),
  name: BRAND,
  url: homeUrl(),
  description,
  inLanguage: "en",
  publisher: { "@id": orgId() },
});

/** Operating systems named in the project's own Install section. */
export function operatingSystems(installMd = ""): string {
  const os: [string, RegExp][] = [["macOS", /macos/i], ["Linux", /linux/i], ["Windows", /windows|powershell/i]];
  return os.filter(([, re]) => re.test(installMd)).map(([name]) => name).join(", ") || "macOS, Linux";
}

export function softwareApplication(t: Project, description: string, installMd: string | undefined, features: string[]): JsonLd {
  const url = abs(`/${t.id}/`);
  const node: JsonLd = {
    "@type": "SoftwareApplication",
    "@id": appId(t.id),
    name: t.title,
    description,
    url,
    applicationCategory: "DeveloperApplication",
    applicationSubCategory: "Command-line tool",
    operatingSystem: operatingSystems(installMd),
    softwareVersion: t.version,
    image: abs(`/images/${t.id}/og.jpg`),
    downloadUrl: `${t.repo}/releases`,
    installUrl: `${url}#install`,
  };
  if (features.length > 0) node.featureList = features;
  Object.assign(node, {
    isAccessibleForFree: true,
    offers: { "@type": "Offer", name: "Free · open source", price: "0", priceCurrency: "USD", url: `${url}#pricing` },
    publisher: { "@id": orgId() },
    sameAs: [...new Set([t.repo, t.homepage, standaloneSites(CFG)[t.id]].filter((x): x is string => !!x))],
    mainEntityOfPage: url,
  });
  return node;
}

/** `programmingLanguage` only when the project's front matter names one: never a guess. */
export const sourceCode = (t: Pick<Project, "id" | "title" | "repo" | "language">): JsonLd => ({
  "@type": "SoftwareSourceCode",
  "@id": `${abs(`/${t.id}/`)}#source`,
  name: `${t.title} source code`,
  codeRepository: t.repo,
  ...(t.language ? { programmingLanguage: t.language } : {}),
  targetProduct: { "@id": appId(t.id) },
});

export const breadcrumbs = (items: [string, string][]): JsonLd => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});

export function techArticle(t: Project, headline: string, description: string, url: string, sourceUrl: string | null, section: string | null): JsonLd {
  const node: JsonLd = {
    "@type": "TechArticle",
    "@id": `${url}#article`,
    headline: headline.slice(0, HEADLINE_MAX),
    description,
    url,
    mainEntityOfPage: url,
    inLanguage: "en",
    image: abs(`/images/${t.id}/og.jpg`),
  };
  if (section) node.articleSection = section;
  node.about = { "@type": "SoftwareApplication", "@id": appId(t.id), name: t.title, url: abs(`/${t.id}/`) };
  node.isPartOf = { "@id": websiteId() };
  node.publisher = { "@id": orgId() };
  if (sourceUrl) node.isBasedOn = sourceUrl;
  return node;
}

/** One schema.org graph, safe to inline in a <script>. */
export const graph = (nodes: JsonLd[]) =>
  JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");

/** Copywriter-approved product <title> and meta description, keyed by project id. */
export const PRODUCT_SEO: Record<string, { title: string; description: string }> = {
  rtok: { title: "Rtok: token-reduction CLI for AI coding agents | Pyrlyn", description: "Rtok cuts tokens for AI coding agents with hooks, an MCP server and an API proxy, all in one Rust binary. Install guides, commands and examples." },
  ketch: { title: "Ketch: install CLI tools from GitHub releases | Pyrlyn", description: "Ketch is a single-binary package manager for macOS, Linux and Windows: it downloads GitHub release assets, verifies checksums and puts them on your PATH." },
  cox: { title: "cox: modular terminal coding agent in Rust | Pyrlyn", description: "cox is a terminal coding agent in Rust with a safe, event-driven core: interactive TUI, headless runs, editor integration via ACP and MCP tools." },
  runa: { title: "Runa: local-first AI CLI for GGUF models | Pyrlyn", description: "Runa checks whether a GGUF model fits your hardware before you download it, runs it locally via ggml / llama.cpp, or calls OpenAI and Anthropic." },
  mailune: { title: "Mailune: local-first mail client with private AI | Pyrlyn", description: "Mailune is a local-first mail client with private AI for macOS, iOS, Windows, Linux, Android and the web. In development, no release yet." },
  swarfr: { title: "Swarfr: shrink Cargo target/ directories safely | Pyrlyn", description: "Swarfr compresses and dedupes Cargo target/ build dirs without deleting what you still build with. Runs under cargo's build lock and keeps mtimes." },
  weft: { title: "Weft: agent-friendly UI description format | Pyrlyn", description: "Weft is an open UI format: strict markup that AI agents read and write, canonical JSON that tools validate and patch. CLI, MCP and editor plugins." },
  stator: { title: "Stator: compile TypeScript to native binaries | Pyrlyn", description: "Stator compiles TypeScript and JavaScript ahead of time to native binaries: unboxed values for typed code, a dynamic path for untyped. Research compiler." },
  aulo: { title: "Aulo: local-first voice agent for your computer | Pyrlyn", description: "Aulo is a planned voice agent that drives your shell, apps and browser, with MCP both ways and local or remote models. Specification stage." },
  scull: { title: "Scull: Rust terminal emulator with native UI | Pyrlyn", description: "Scull is a terminal emulator with a Rust core and a native interface per platform: SwiftUI on macOS, WinUI on Windows. Early scaffold." },
  kerf: { title: "Kerf: Rust IDE core with sandboxed WASM plugins | Pyrlyn", description: "Kerf is an IDE with a small Rust core, a tree-sitter semantic index and sandboxed WASM plugins; LSP and DAP run as separate processes. Research stage." },
  bindsmith: { title: "Bindsmith: Dart bindings for native APIs | Pyrlyn", description: "Bindsmith generates Dart bindings for native APIs on six Flutter platforms from one bindsmith.yaml: Android, iOS, macOS, Windows, Linux and Web." },
};

/** Markdown to plain text (comments, link targets and emphasis marks dropped). */
export const plain = (s = "") =>
  s.replace(/<!--[\s\S]*?-->/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*_]/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

/** Cut at a sentence end if one is late enough, else at a word boundary. */
export function clip(text: string, max = CLIP_DEFAULT): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const dot = cut.search(/[.!?](?=\s)[^.!?]*$/);
  return dot > max * SENTENCE_CUT_RATIO ? cut.slice(0, dot + 1) : `${cut.slice(0, max - 1).replace(/[\s,;:—-]+\S*$/, "")}…`;
}

export const firstSentence = (md = "") => plain(md).match(/^(.*?[.!?])(\s|$)/)?.[1] ?? "";

export function wordClip(text: string, max: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[\s,;:—-]+$/, "")}…`;
}

export function productTitle(t: Project): string {
  const seo = PRODUCT_SEO[t.id];
  if (seo) return seo.title;
  const lead = `${t.title}: ${t.tagline.replace(/\.$/, "").split(" — ")[0]}`;
  return lead.length + BRAND.length + 3 <= TITLE_MAX ? `${lead} | ${BRAND}` : wordClip(lead, TITLE_MAX);
}

export function productDescription(t: Project, overviewMd = ""): string {
  const seo = PRODUCT_SEO[t.id];
  if (seo) return seo.description;
  const more = firstSentence(overviewMd);
  return more && t.tagline.length + 1 + more.length <= DESCRIPTION_MAX ? `${t.tagline} ${more}` : clip(t.tagline, DESCRIPTION_MAX);
}

export const docsIndexTitle = (product: string) => `${product} docs: guides, commands and config | ${BRAND}`;

export const docsIndexDescription = (product: string, tagline: string, pages: number, groups: string[]) =>
  wordClip(`${product} documentation: ${tagline.replace(/\.$/, "")}. ${pages} pages: ${groups.join(", ")}.`, DESCRIPTION_MAX);

export function documentationTitle(title: string, product: string, file: string | null): string {
  const language = file?.match(/^(ru|uk)\//)?.[1];
  const tail = ` · ${product} docs${language ? ` (${language})` : ""}`;
  const doc = plain(title);
  const full = `${doc}${tail} | ${BRAND}`;
  if (full.length <= TITLE_MAX) return full;
  if (doc.length + tail.length <= TITLE_MAX) return `${doc}${tail}`;
  return `${wordClip(doc, TITLE_MAX - tail.length)}${tail}`;
}

export function documentationDescription(title: string, product: string, summary: string, tagline: string, shared: boolean): string {
  const own = plain(summary);
  const fallback = `${plain(title)} in the ${product} docs: ${tagline.replace(/\.$/, "")}.`;
  const text = !own ? fallback : shared ? `${plain(title)}: ${own}` : own.length < SUMMARY_MIN ? `${own} ${fallback}` : own;
  return wordClip(text, DESCRIPTION_MAX);
}
