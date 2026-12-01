// Site-owned copy kept as JSON in src/data (showcase demos and flows, docs overviews, docs navigation).
import showcaseJson from "../data/showcase.json";
import overviewsJson from "../data/docs-overview.json";
import docsNavJson from "../data/docs-nav.json";

export interface DemoStep { cmd: string; note?: string; out?: string[] }
export interface Demo { title: string; caption: string; steps: DemoStep[] }
export interface FlowNode { label: string; detail: string }
export interface Flow { title: string; nodes: FlowNode[] }
export interface Scene { id: string; label: string; sub: string; demo: Demo }
export interface Showcase { demos: Record<string, Demo>; flows: Record<string, Flow>; coxScenes: Scene[] }

export interface StripItem { label: string; cmd: string }
export interface OverviewStep { title: string; text: string; cmd?: string }
export interface Concept { eyebrow: string; title: string; body: string; code: string; lang: string; caption: string }
export interface OverviewTable { eyebrow: string; title: string; head: string[]; rows: string[][] }
export interface Notice { label: string; text: string; kind: string }
export interface Faq { q: string; a: string }
export interface Overview {
  eyebrow: string; headline: string; lead: string; strip: StripItem[]; steps: OverviewStep[];
  concept: Concept; table: OverviewTable; notice: Notice; faq: Faq[]; next: string[]; from?: string[];
}
export interface NavItem { file?: string; page?: string; title?: string; summary?: string }
export interface NavGroup { label: string; items: NavItem[] }
export interface ProductNav { groups: NavGroup[]; exclude?: Record<string, string> }

export const SHOWCASE = showcaseJson as unknown as Showcase;
export const OVERVIEWS = overviewsJson as unknown as Record<string, Overview>;
/** Keys starting with "$" are comments in docs-nav.json. */
export const DOCS_NAV: Record<string, ProductNav> = Object.fromEntries(
  Object.entries(docsNavJson as Record<string, unknown>).filter(([k]) => !k.startsWith("$")),
) as Record<string, ProductNav>;

/** Most steps a demo built from usage examples shows. */
const USAGE_DEMO_STEPS = 6;

/** A demo from a product's usage examples when no hand-made demo exists. */
export function demoFromUsage(title: string, blocks: string[], name = title): Demo {
  const steps = blocks
    .flatMap((b) => b.split("\n"))
    .filter((l) => l.trim() !== "")
    .slice(0, USAGE_DEMO_STEPS)
    .map((l): DemoStep => {
      const m = l.match(/^(.*?)(\s+#\s.*)$/);
      return m ? { cmd: m[1], note: m[2].trim() } : { cmd: l };
    });
  return { title: `${title} — zsh`, caption: `Commands from the ${name} usage examples.`, steps };
}
