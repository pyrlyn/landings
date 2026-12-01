// Small DOM helpers for the site bundle.

export const REDUCE_MOTION = "(prefers-reduced-motion: reduce)";
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/** Deadline for idle callbacks, in ms. */
const IDLE_TIMEOUT_MS = 2000;
/** Fallback delay when requestIdleCallback is missing, in ms. */
const IDLE_FALLBACK_MS = 1;

export const passive: AddEventListenerOptions = { passive: true };
export const noScroll: FocusOptions = { preventScroll: true };

/** First match. */
export const q = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document): T | null => root.querySelector<T>(sel);

/** First match for elements the markup always has. */
export const qq = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document): T => root.querySelector<T>(sel) as T;

/** All matches as an array. */
export const qa = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document): T[] => Array.from(root.querySelectorAll<T>(sel));

export const mq = (query: string): MediaQueryList => window.matchMedia(query);
export const reducedMotion = (): boolean => mq(REDUCE_MOTION).matches;
export const html = (): HTMLElement => document.documentElement;

/** Run when the browser is idle (or soon). */
export function idle(fn: () => void): void {
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(fn, { timeout: IDLE_TIMEOUT_MS });
  else window.setTimeout(fn, IDLE_FALLBACK_MS);
}

/** Run `fn` once the element is in view. */
export function onVisible(el: Element, threshold: number, fn: () => void): void {
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
  }, { threshold });
  io.observe(el);
}

/** The event target as an element (or null). */
export const targetEl = (e: Event): Element | null => (e.target instanceof Element ? e.target : null);

/** Closest ancestor of the event target matching `sel`. */
export const closestOf = (e: Event, sel: string): Element | null => targetEl(e)?.closest(sel) ?? null;

/** The element focus moves to, for focus events. */
export const related = (e: Event): Element | null => ((e as FocusEvent).relatedTarget as Element | null) ?? null;

export const setStyle = (el: Element | null | undefined, name: string, value: string): void => { (el as HTMLElement | null)?.style.setProperty(name, value); };

export const cssVar = (name: string): string => window.getComputedStyle(html()).getPropertyValue(name).trim();

/** Keys of a keyboard event. */
export const keyOf = (e: Event): string => (e as KeyboardEvent).key;

/** Closes open `<details>` menus on outside click, Esc (focus back to the summary) and focus leaving. */
export function wireMenus(menus: HTMLDetailsElement[]): void {
  document.addEventListener("click", (e) => { for (const d of menus) if (d.open && !d.contains(targetEl(e))) d.open = false; });
  document.addEventListener("keydown", (e) => {
    if (keyOf(e) !== "Escape") return;
    for (const d of menus) if (d.open) { d.open = false; q("summary", d)?.focus(); }
  });
  for (const d of menus) d.addEventListener("focusout", (e) => { const to = related(e); if (d.open && to && !d.contains(to)) d.open = false; });
}
