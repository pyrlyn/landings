// Build-time site config, read from the environment. Only public values belong here: the Algolia key
// must be search-only, never the Admin key. The GA4 / PostHog fallbacks are the site's public IDs;
// set GA_MEASUREMENT_ID or POSTHOG_KEY to "off" to disable one.

const GA_FALLBACK = "G-61CRNDXXYK";
const POSTHOG_FALLBACK = "phc_oirHFL4DjcX7uyo2fmEaiXB3KA25Qyv8HoAbVEv32xkH";
const POSTHOG_HOST_DEFAULT = "https://eu.i.posthog.com";
const SITE_URL_DEFAULT = "https://pyrlyn.dev";
const ALGOLIA_INDEX_DEFAULT = "pyrlyn";
export const MAILUNE_URL_DEFAULT = "https://mailune.app/";

const HTTP_URL = /^https?:\/\/\S+$/;

export interface SiteConfig {
  /** Absolute origin, e.g. https://pyrlyn.dev */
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
  /** Origin of the standalone Mailune landing (landings/mailune); the Mailune teaser page links there. */
  mailuneUrl: string;
}

type Env = Record<string, string | undefined>;

/** Normalizes SITE_BASE to "/" or "/<path>/". Surrounding whitespace is dropped, like every other variable. */
export function normalizeBase(raw: string | undefined): string {
  const trimmed = (raw ?? "/").trim().replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}/` : "/";
}

export function configFromEnv(env: Env): SiteConfig {
  const v = (k: string) => (env[k] ?? "").trim();
  const ga = v("GA_MEASUREMENT_ID") || GA_FALLBACK;
  const ph = v("POSTHOG_KEY") || POSTHOG_FALLBACK;
  const api = v("API_URL");
  const mailune = v("MAILUNE_URL");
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
    mailuneUrl: HTTP_URL.test(mailune) ? mailune : MAILUNE_URL_DEFAULT,
  };
}

export const algoliaEnabled = (c: SiteConfig) => c.algoliaAppId !== "" && c.algoliaSearchKey !== "";

/** Standalone landing per product slug: its teaser page here links to that site instead of carrying the full copy. */
export const standaloneSites = (c: SiteConfig): Record<string, string> => ({ mailune: c.mailuneUrl });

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
