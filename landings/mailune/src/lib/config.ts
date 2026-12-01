// Build-time site config, read from the environment. Only public values belong here: the Algolia key
// must be search-only, never the Admin key. The GA4 / PostHog fallbacks are the site's public IDs;
// set GA_MEASUREMENT_ID or POSTHOG_KEY to "off" to disable one.

const GA_FALLBACK = "G-61CRNDXXYK";
const POSTHOG_FALLBACK = "phc_oirHFL4DjcX7uyo2fmEaiXB3KA25Qyv8HoAbVEv32xkH";
const POSTHOG_HOST_DEFAULT = "https://eu.i.posthog.com";
const SITE_URL_DEFAULT = "https://mailune.app";
const ALGOLIA_INDEX_DEFAULT = "pyrlyn";
export const PYRLYN_URL_DEFAULT = "https://pyrlyn.dev";

const HTTP_URL = /^https?:\/\/\S+$/;

export interface SiteConfig {
  /** Absolute origin, e.g. https://mailune.app */
  siteUrl: string;
  /** Base path with leading and trailing slash, e.g. "/" or "/landing/". */
  base: string;
  gaMeasurementId: string;
  posthogKey: string;
  posthogHost: string;
  algoliaAppId: string;
  algoliaSearchKey: string;
  algoliaIndex: string;
  apiUrl: string;
  /** Load analytics after window load + idle (PERF_DEFER_ANALYTICS=0 loads them at once). */
  deferAnalytics: boolean;
  /** Origin of the Pyrlyn site (catalog, team, support), linked from the header and footer. */
  pyrlynUrl: string;
}

type Env = Record<string, string | undefined>;

/** Normalizes SITE_BASE to "/" or "/<path>/". */
export function normalizeBase(raw: string | undefined): string {
  const trimmed = (raw ?? "/").replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}/` : "/";
}

export function configFromEnv(env: Env): SiteConfig {
  const v = (k: string) => (env[k] ?? "").trim();
  const ga = v("GA_MEASUREMENT_ID") || GA_FALLBACK;
  const ph = v("POSTHOG_KEY") || POSTHOG_FALLBACK;
  const api = v("API_URL");
  return {
    siteUrl: v("SITE_URL") || SITE_URL_DEFAULT,
    base: normalizeBase(env.SITE_BASE),
    gaMeasurementId: /^G-[A-Z0-9]+$/.test(ga) ? ga : "",
    posthogKey: /^phc_[A-Za-z0-9]+$/.test(ph) ? ph : "",
    posthogHost: v("POSTHOG_HOST") || POSTHOG_HOST_DEFAULT,
    algoliaAppId: v("ALGOLIA_APP_ID"),
    algoliaSearchKey: v("ALGOLIA_SEARCH_KEY"),
    algoliaIndex: v("ALGOLIA_INDEX") || ALGOLIA_INDEX_DEFAULT,
    apiUrl: HTTP_URL.test(api) ? api : "",
    deferAnalytics: env.PERF_DEFER_ANALYTICS !== "0",
    pyrlynUrl: v("PYRLYN_URL") || PYRLYN_URL_DEFAULT,
  };
}

export const algoliaEnabled = (c: SiteConfig) => c.algoliaAppId !== "" && c.algoliaSearchKey !== "";

/** Absolute URL of a page on the Pyrlyn site. */
export const pyrlynFor = (c: SiteConfig, path = "/"): string => c.pyrlynUrl.replace(/\/+$/, "") + (path.startsWith("/") ? path : `/${path}`);

/** This landing has no standalone product sites of its own. */
export const standaloneSites = (_c: SiteConfig): Record<string, string> => ({});

/** Prefix an internal path with the configured base. */
export function urlFor(c: SiteConfig, path = "/"): string {
  const b = c.base.replace(/\/+$/, "");
  return b + (path.startsWith("/") ? path : `/${path}`);
}

/** Absolute URL of an internal path, under the configured base. */
export const absFor = (c: SiteConfig, path = "/") => c.siteUrl.replace(/\/+$/, "") + urlFor(c, path);

/** The config of this build. */
export const CFG: SiteConfig = configFromEnv(process.env);
export const url = (path = "/") => urlFor(CFG, path);
export const abs = (path = "/") => absFor(CFG, path);
export const pyrlyn = (path = "/") => pyrlynFor(CFG, path);
