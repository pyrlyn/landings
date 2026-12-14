// Marketplace helpers over content/projects (the `projects` content collection).
import { getCollection } from "astro:content";
import { harvestFromMarkdown, normalizeNames } from "./names.ts";
import { CATEGORIES, categoryOf, isFreeOnly, PRO, PRO_FALLBACK, RELEASE_STATUS, RELEASE_STATUS_FALLBACK, THEMES, VISIBLE_PRODUCTS, type Category, type Pro } from "./site.ts";

// Product subcommands used anywhere in the synced copy (fenced code and code spans), so
// "<name> <cmd>" stays lowercase in prose without editing DEFAULT_COMMANDS.
harvestFromMarkdown(Object.values(import.meta.glob<string>("/content/**/*.md", { query: "?raw", import: "default", eager: true })));

/** One product, read from content/projects/<id>.md (contract: CONTENT_CONTRACT.md). */
export interface Project {
  id: string;
  /** Display title (product names capitalized). */
  title: string;
  /** Synced spelling, for logo marks. */
  rawTitle: string;
  tagline: string;
  repo: string;
  homepage?: string;
  install: string;
  installAlternatives: string[];
  version: string;
  status?: string;
  accent: string;
  accent2?: string;
  accentLight?: string;
  proPrice?: string;
  featured: boolean;
  order?: number;
  /** Main programming language of the source code, when the front matter names one. */
  language?: string;
  body: string;
}

/** Rank for products without an `order`; hidden products: cox, runa, weft, swarfr, aulo, scull, kerf, stator, bindsmith. */
const DEFAULT_ORDER = ["rtok", "ketch", "mailune"];
const UNRANKED = 1000;
const rank = (p: Project) => p.order ?? (DEFAULT_ORDER.includes(p.id) ? DEFAULT_ORDER.indexOf(p.id) : UNRANKED);

let cached: Project[] | undefined;

/** Visible products in catalog order. Fails the build when VISIBLE_PRODUCTS and content/projects disagree. */
export async function getTools(): Promise<Project[]> {
  if (cached) return cached;
  const entries = await getCollection("projects");
  const tools = entries
    .map((e): Project => ({
      id: e.id,
      title: normalizeNames(e.data.title),
      rawTitle: e.data.title,
      tagline: normalizeNames(e.data.tagline),
      repo: e.data.repo,
      homepage: e.data.homepage,
      install: e.data.install,
      installAlternatives: e.data.install_alternatives ?? [],
      version: e.data.version,
      status: e.data.status,
      accent: e.data.accent,
      accent2: e.data.accent2,
      accentLight: e.data.accentLight,
      proPrice: e.data.pro_price,
      featured: e.data.featured === true,
      language: e.data.language,
      order: e.data.order,
      body: e.body ?? "",
    }))
    .filter((p) => VISIBLE_PRODUCTS.has(p.id))
    .sort((a, b) => rank(a) - rank(b) || (a.title < b.title ? -1 : a.title > b.title ? 1 : 0));
  if (tools.length === 0) throw new Error(`no visible projects in content/projects (VISIBLE_PRODUCTS=${[...VISIBLE_PRODUCTS].join(",")})`);
  const missing = [...VISIBLE_PRODUCTS].filter((id) => !tools.some((t) => t.id === id));
  if (missing.length > 0) throw new Error(`VISIBLE_PRODUCTS missing project files: ${missing.join(",")}`);
  cached = tools;
  return tools;
}

export const featuredTool = (tools: Project[]) => tools.find((t) => t.featured) ?? tools[0];
export const byId = (tools: Project[], id: string) => tools.find((t) => t.id === id);

/** Tools that sell a Pro tier; free-only products are left out. */
export const hasPro = (t: Project) => !isFreeOnly(t.id);

/** Placeholder Pro tier: front matter `pro_price`, else PRO. Product pages swap it for the API's plans in the browser. */
export function proFor(t: Project): Pro {
  const base = PRO[t.id] ?? PRO_FALLBACK;
  return { price: t.proPrice ?? base.price, features: base.features };
}

export const statusFor = (t: Project) => t.status ?? RELEASE_STATUS[t.id] ?? RELEASE_STATUS_FALLBACK;

export function accentsFor(t: Project) {
  const theme = THEMES[t.id];
  return {
    accent: t.accent,
    accent2: t.accent2 ?? theme?.accent2 ?? t.accent,
    accentLight: t.accentLight ?? theme?.accentLight ?? t.accent,
  };
}

/** Short badge label: every product is in active development. */
export const versionLabel = (_t: Project) => "in development";

/** Short install for cards: prefer a `ketch install …` alternative. */
export const cardInstall = (t: Project) => t.installAlternatives.find((c) => c.startsWith("ketch ")) ?? t.install;

/** Category of a tool (falls back to the last category so an unmapped tool is still shown). */
export const categoryFor = (t: Project): Category => categoryOf(t.id) ?? CATEGORIES[CATEGORIES.length - 1];

/** Tools grouped by category in CATEGORIES order; empty categories are dropped. */
export function groupByCategory(tools: Project[]) {
  return [...CATEGORIES]
    .sort((a, b) => a.order - b.order)
    .map((category) => ({ category, tools: tools.filter((t) => categoryFor(t).id === category.id) }))
    .filter((g) => g.tools.length > 0);
}
