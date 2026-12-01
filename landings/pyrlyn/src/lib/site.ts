// Site-wide constants. Product facts that the docs sync must not overwrite live here.

/** Site brand: the site, nav, footer and GitHub org are all Pyrlyn. */
export const BRAND = "Pyrlyn";

export interface Pro { price: string; features: string[] }

/** PLACEHOLDER Pro tiers per tool. Front matter `pro_price` overrides the price. Nothing here is a real offer. */
export const PRO: Record<string, Pro> = {
  rtok: { price: "$0 / mo", features: ["Team-wide ledger sync", "Hosted savings dashboard", "Priority support"] },
  cox: { price: "$0 / mo", features: ["Shared session history", "Org permission policies", "Priority support"] },
  ketch: { price: "$0 / mo", features: ["Private package registry", "Fleet lockfile sync", "Priority support"] },
};
export const PRO_FALLBACK: Pro = { price: "$0 / mo", features: ["Team features", "Hosted dashboard", "Priority support"] };

/** Products that are completely free: no Pro tier, no price, no paid options anywhere on the site. */
export const FREE_ONLY: ReadonlySet<string> = new Set(["stator", "weft"]);
export const isFreeOnly = (slug: string) => FREE_ONLY.has(slug);

/** Footnote for every Pro price shown on the site. */
export const PRO_PRICE_NOTE = "* Free during the preview (beta) version.";

/** Short real "free" highlights per tool for the pricing table. */
export const FREE_HIGHLIGHTS: Record<string, string[]> = {
  rtok: ["Hooks, MCP server and API proxy", "Lossless archive with rtok expand", "Local stats and doctor"],
  cox: ["Terminal UI and headless runs", "Sandboxed tools by default", "Local cost ledger"],
  ketch: ["Install from any GitHub release", "SHA-256 verification", "Rollback, lock and sync"],
  runa: ["Fit check before any download", "Local GGUF and cloud APIs, same controls", "OpenAI-compatible runa serve"],
  mailune: ["Direct to IMAP, JMAP, Gmail and Graph", "On-device AI by default", "Encrypted mail stays local"],
  weft: ["The weft command: validate, fmt, explain", "MCP server and editor plugins", "Render to HTML, React, SwiftUI and Slint"],
  swarfr: ["Lossless compress and dedupe", "Seed new worktrees from a sibling", "Read-only status and advise"],
  aulo: ["The full specification and plan", "gRPC API reference", "Free, open-source edition when it ships"],
  scull: ["Rust core, native UI per platform", "Research on six terminals", "Open development from day one"],
  kerf: ["Research on ten editors", "Sandboxed WASM plugin design", "Open development from day one"],
  stator: ["ts and js modes", "stator explain verdicts", "vite-stator bundler for js mode"],
  bindsmith: ["Six platforms from one YAML", "Review markers and verify", "CI-safe dump, diff and --check"],
};

export interface LicenseItem { name: string; text: string }
export interface License { short: string; lead: string; items: LicenseItem[] }

/** One license wording for every project; Weft and Stator override it. */
export const LICENSE: License = {
  short: "GPLv3 or commercial — your choice",
  lead: "",
  items: [
    { name: "GNU GPLv3", text: "free for open-source applications on any platform, including embedded systems." },
    { name: "Commercial license", text: "for proprietary applications, including embedded systems." },
  ],
};
export const LICENSE_OVERRIDES: Record<string, License> = {
  stator: {
    short: "Free · GNU GPLv3",
    lead: "Stator is free and licensed under the GNU GPLv3:",
    items: [{ name: "GNU GPLv3", text: "use, modify and distribute it under the terms in LICENSE." }],
  },
  weft: {
    short: "Apache License 2.0",
    lead: "Weft is licensed under the Apache License 2.0:",
    items: [{ name: "Apache License 2.0", text: "use, modify and distribute it, including in proprietary software, under the terms in LICENSE." }],
  },
};
export const licenseFor = (slug: string): License => LICENSE_OVERRIDES[slug] ?? LICENSE;

export interface Theme { accent: string; accent2: string; accentLight: string; bg: string; images: string }

/** Page themes. Front matter accents override these for project pages. */
export const THEMES: Record<string, Theme> = {
  home: { accent: "#4C8DFF", accent2: "#3EE6C4", accentLight: "#2F6BDB", bg: "#070910", images: "home" },
  rtok: { accent: "#5CE1FF", accent2: "#FF6B4A", accentLight: "#0B7FA0", bg: "#06101A", images: "rtok" },
  cox: { accent: "#A8E06C", accent2: "#6FD6B4", accentLight: "#3D8B3A", bg: "#070B09", images: "cox" },
  ketch: { accent: "#3DDCB0", accent2: "#5CC8FF", accentLight: "#0F6F5C", bg: "#06100F", images: "ketch" },
  runa: { accent: "#E85A3C", accent2: "#FFB088", accentLight: "#C94830", bg: "#120E0C", images: "runa" },
  mailune: { accent: "#8FB4D9", accent2: "#B7D0E8", accentLight: "#335C8C", bg: "#171714", images: "mailune" },
  weft: { accent: "#A89BFF", accent2: "#F2C46D", accentLight: "#5B4BD1", bg: "#0C0B16", images: "weft" },
  swarfr: { accent: "#E9B45A", accent2: "#7FA8D6", accentLight: "#9A6A16", bg: "#0E0D0B", images: "swarfr" },
  aulo: { accent: "#FF7AA2", accent2: "#7EF2D0", accentLight: "#C2386A", bg: "#120B10", images: "aulo" },
  scull: { accent: "#EDE6D6", accent2: "#45E39A", accentLight: "#2E7D5B", bg: "#0A0C0B", images: "scull" },
  kerf: { accent: "#C6F24E", accent2: "#FF6BD6", accentLight: "#5E7A12", bg: "#0B0C08", images: "kerf" },
  stator: { accent: "#5B7CFF", accent2: "#9AA3B5", accentLight: "#3352D6", bg: "#0C0E14", images: "stator" },
  bindsmith: { accent: "#C87941", accent2: "#13B9FD", accentLight: "#A35F2E", bg: "#121416", images: "bindsmith" },
};
export const themeFor = (key: string): Theme => THEMES[key] ?? THEMES.home;

/** Release status per product; a `status` in synced front matter wins. */
export const RELEASE_STATUS: Record<string, string> = {
  rtok: "In development · no stable release yet",
  ketch: "In development · no stable release yet",
  cox: "In development · no stable release yet",
  runa: "In development · no release yet",
  mailune: "In development · no release yet",
  weft: "Prototype · no release yet",
  swarfr: "In development · no stable release yet",
  aulo: "Specification only · no code yet",
  scull: "Early scaffold · no release yet",
  kerf: "Research · no code yet",
  stator: "Research compiler · no release yet",
  bindsmith: "In development · no release yet",
};
export const RELEASE_STATUS_FALLBACK = "In development";

/** README facts the synced site copy does not carry but the page must keep. */
export const CAVEATS: Record<string, string> = {
  runa: "Runa has no published release yet, so the installer above works from the first GitHub release. Until then, build from source (see Install below).",
  rtok: "Token savings are estimates from a chars-per-token heuristic until matched against provider usage. No live A/B cost reduction has been established yet.",
};

export interface Category { id: string; label: string; description: string; order: number }
export const CATEGORIES: Category[] = [
  { id: "ai", label: "AI & agents", description: "Coding agents, local models and token savings.", order: 1 },
  { id: "devtools", label: "Developer tools", description: "CLI, build, terminal and editor tooling.", order: 2 },
  { id: "languages", label: "Languages & formats", description: "Compilers and machine-readable formats.", order: 3 },
  { id: "apps", label: "Apps", description: "End-user applications.", order: 4 },
];

/**
 * Products shown in the catalog, nav, footer and generated routes.
 * Everything else under content/projects stays on disk but is hidden: the catalog filters it out,
 * so no product page or docs are generated (nginx returns HTTP 404 for those paths).
 */
export const VISIBLE_PRODUCTS: ReadonlySet<string> = new Set(["rtok", "ketch", "mailune"]);

/** Category per product slug. A new, renamed or removed product must be updated here. */
export const PRODUCT_CATEGORY: Record<string, string> = {
  rtok: "ai",
  ketch: "devtools",
  mailune: "apps",
  // Hidden (not in VISIBLE_PRODUCTS, kept commented so categories stay documented):
  // cox: "ai", runa: "ai", aulo: "ai",
  // swarfr: "devtools", scull: "devtools", kerf: "devtools", bindsmith: "devtools",
  // weft: "languages", stator: "languages",
};
export const categoryOf = (slug: string) => CATEGORIES.find((c) => c.id === PRODUCT_CATEGORY[slug]);
