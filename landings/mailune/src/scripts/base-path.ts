// The site base path as the browser sees it, derived from this bundle's own URL: Astro writes the
// bundles to <base>_assets/, so the bundle URL tells the client the configured SITE_BASE.

const ASSETS_DIR = "/_assets/";

/** Base path ("/" or "/<prefix>/") for a bundle URL such as https://example.com/landing/_assets/site.js. */
export function basePathOf(moduleUrl: string): string {
  try {
    const { pathname } = new URL(moduleUrl);
    const at = pathname.lastIndexOf(ASSETS_DIR);
    return at >= 0 ? pathname.slice(0, at + 1) : "/";
  } catch {
    return "/";
  }
}
