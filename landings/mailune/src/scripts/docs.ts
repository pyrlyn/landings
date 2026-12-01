// Docs pages: the sticky nav strip (edge fades, sliding underline, section menu) and the on-page TOC.
import { passive, q, qa, qq, related, setStyle, wireMenus } from "./dom.ts";

/** Scroll distance from an edge before its fade shows, in px. */
const FADE_EDGE_PX = 4;
/** Horizontal padding of a tab; the underline spans the label only, in px. */
const TAB_PAD_PX = 12;
/** The TOC marks the last heading above this offset from the viewport top, in px. */
const TOC_OFFSET_PX = 200;
const HALF = 2;

/** Docs nav: edge fades while the strip overflows, the current tab scrolled into view, and an underline that
 * follows hover/focus and returns to the current page. Section menus close like the header menu. */
export function initDocsNav(nav: HTMLElement): void {
  const scroller = q("[data-dnav-scroller]", nav);
  if (!scroller) return;
  const indicator = qq(".dnav__indicator", scroller);
  const tabs = qa(".dnav__tab", scroller);
  const current = tabs.find((t) => t.getAttribute("aria-current") === "page") ?? null;
  const fades = () => {
    const maxL = scroller.scrollWidth - scroller.clientWidth;
    scroller.toggleAttribute("data-fade-l", scroller.scrollLeft > FADE_EDGE_PX);
    scroller.toggleAttribute("data-fade-r", scroller.scrollLeft < maxL - FADE_EDGE_PX);
  };
  const moveTo = (el: HTMLElement | null) => {
    if (!el) { setStyle(indicator, "--w", "0"); return; }
    const left = el.getBoundingClientRect().left - scroller.getBoundingClientRect().left + scroller.scrollLeft;
    setStyle(indicator, "--x", `${left + TAB_PAD_PX}px`);
    // Unitless: the stylesheet uses it as a scaleX() factor on a 1px bar.
    setStyle(indicator, "--w", `${Math.max(el.offsetWidth - TAB_PAD_PX * HALF, 0)}`);
  };
  if (current) {
    const left = current.getBoundingClientRect().left - scroller.getBoundingClientRect().left;
    scroller.scrollLeft = Math.max(0, left - (scroller.clientWidth - current.offsetWidth) / HALF);
  }
  moveTo(current);
  nav.classList.add("is-ready");
  fades();
  for (const t of tabs) { t.addEventListener("pointerenter", () => moveTo(t)); t.addEventListener("focus", () => moveTo(t)); }
  scroller.addEventListener("scroll", () => fades(), passive);
  window.addEventListener("resize", () => { fades(); moveTo(current); }, passive);
  scroller.addEventListener("pointerleave", () => moveTo(current));
  scroller.addEventListener("focusout", (e) => { if (!scroller.contains(related(e))) moveTo(current); });
  document.fonts?.ready.then(() => { moveTo(current); fades(); }, () => {});
  wireMenus(qa<HTMLDetailsElement>("details[data-menu]", nav));
}

/** Docs TOC: aria-current on the link of the section being read (the last heading above 200 px). */
export function initToc(root: HTMLElement): void {
  const links = qa<HTMLAnchorElement>("[data-toc-link]", root);
  if (links.length === 0) return;
  const ids = links.map((l) => decodeURIComponent(l.hash.slice(1)));
  const onScroll = () => {
    let active: string | null = null;
    for (const id of ids) {
      const h = document.getElementById(id);
      if (!h) continue;
      if (active == null || h.getBoundingClientRect().top < TOC_OFFSET_PX) active = id;
    }
    if (active == null) return;
    let marked = false;
    links.forEach((l, k) => {
      // Only the last link for an id is marked.
      const isIt = ids[k] === active && ids.lastIndexOf(active) === k;
      if (isIt && !marked) { l.setAttribute("aria-current", "true"); marked = true; } else l.removeAttribute("aria-current");
    });
  };
  window.addEventListener("scroll", () => onScroll(), passive);
  onScroll();
}
