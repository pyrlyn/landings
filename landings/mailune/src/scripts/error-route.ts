/*
 * Routes uncaught errors from our own bundles to /500.html with location.replace (no Back loop).
 * Filter rules:
 * - window "error": only script errors whose filename starts with <this origin>/_assets/.
 *   Extensions (chrome-extension://, moz-extension://), third-party and inline scripts, cross-origin
 *   "Script error." (empty filename) and resource load errors (img/script/link targets) are ignored.
 * - "unhandledrejection": only when the reason's stack mentions <this origin>/_assets/.
 * - "ResizeObserver loop ..." messages are ignored.
 * - Never active on /404.html, /500.html, /50x.html or any page rendering .err__code (nginx serves
 *   404.html at the missing URL itself), and it fires at most once per page.
 * Test hook: ?__throw=1 throws from this bundle once on load.
 */
import { basePathOf } from "./base-path.ts";

const ERROR_PAGES = /^\/(404|500|50x)(\.html)?\/?$/;
const NOISE = /ResizeObserver loop/i;
const THROW_HOOK = /[?&]__throw=1(&|$)/;

export function initErrorRoute(): void {
  // Under a SITE_BASE prefix the paths carry that prefix (/landing/_assets/, /landing/500.html).
  const base = basePathOf(import.meta.url);
  const here = location.pathname.startsWith(base) ? "/" + location.pathname.slice(base.length) : location.pathname;
  if (ERROR_PAGES.test(here) || document.querySelector(".err__code")) return;
  const own = location.origin + base + "_assets/";
  let gone = false;
  const go = () => { if (gone) return; gone = true; location.replace(base + "500.html"); };
  const noise = (m: unknown) => NOISE.test(String(m || ""));
  window.addEventListener("error", (e) => {
    if (e.target && e.target !== window) return;
    if (noise(e.message)) return;
    if (typeof e.filename !== "string" || e.filename.indexOf(own) !== 0) return;
    go();
  });
  window.addEventListener("unhandledrejection", (e) => {
    const r = e?.reason;
    const s = r?.stack ? String(r.stack) : "";
    if (noise(r?.message) || s.indexOf(own) < 0) return;
    go();
  });
  if (THROW_HOOK.test(location.search)) setTimeout(() => { throw new Error("__throw test"); }, 0);
}
