// Header and page chrome: menus, theme toggle, auto-collapsing nav, audience toggle, copy buttons.
import { closestOf, html, idle, keyOf, mq, noScroll, q, qa, reducedMotion, targetEl, wireMenus } from "./dom.ts";

const THEME_KEY = "pyrlyn-theme";
/** Header auto-hide delay when the CSS variable is missing, in seconds. */
const DEFAULT_AUTOHIDE_S = 4;
const MS_PER_S = 1000;
const TOAST_MS = 1600;
const COPIED_MS = 1800;

/** Products menu and docs section menu: <details>, closed on Esc, outside click, focus leaving. */
export function initMenus(): void {
  wireMenus(qa<HTMLDetailsElement>("details[data-menu]"));
}

declare global { interface Window { __applyThemeMeta?: (mode: string) => void } }

/** Theme toggle; first paint is set by the inline head script. */
export function initTheme(): void {
  const root = html();
  const btn = q("[data-theme-toggle]");
  const cur = () => (root.getAttribute("data-mode") === "light" ? "light" : "dark");
  const label = () => btn?.setAttribute("aria-label", cur() === "light" ? "Switch to dark theme" : "Switch to light theme");
  const apply = (m: string) => {
    root.setAttribute("data-mode", m); root.style.setProperty("color-scheme", m);
    window.__applyThemeMeta?.(m); label();
  };
  label();
  btn?.addEventListener("click", () => {
    const n = cur() === "light" ? "dark" : "light";
    try { localStorage.setItem(THEME_KEY, n); } catch { /* storage blocked */ }
    apply(n);
  });
  mq("(prefers-color-scheme: light)").addEventListener("change", (e) => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch { /* storage blocked */ }
    if (saved == null) apply(e.matches ? "light" : "dark");
  });
}

/** Auto-collapsing product/docs header with the peek strip. */
export function initNavPin(): void {
  const nav = q("[data-nav-auto]");
  if (!nav) return;
  const peek = q(".nav__peek .nav__peek-btn", nav);
  const unpin = q(".nav__unpin", nav);
  let pinned = false;
  const set = (next: boolean, keyboard: boolean) => {
    const hadFocus = nav.contains(document.activeElement);
    nav.toggleAttribute("data-pinned", next); pinned = next; peek?.setAttribute("aria-expanded", String(next));
    if (keyboard) {
      if (next && unpin && unpin.offsetParent) unpin.focus(noScroll);
      else if (!next && hadFocus) peek?.focus(noScroll);
    } else if (hadFocus) (document.activeElement as HTMLElement | null)?.blur();
  };
  const secs = parseFloat(window.getComputedStyle(html()).getPropertyValue("--header-autohide"));
  const ms = (secs > 0 ? secs : DEFAULT_AUTOHIDE_S) * MS_PER_S;
  const arm = () => {
    const inner = q(".nav__inner", nav);
    if (inner) void window.getComputedStyle(inner).opacity; // Flush styles so the collapse transitions.
    nav.setAttribute("data-collapsed", "");
  };
  window.setTimeout(arm, reducedMotion() ? Math.trunc(ms) : 0);
  peek?.addEventListener("click", (e) => set(true, e.detail === 0));
  unpin?.addEventListener("click", (e) => set(false, e.detail === 0));
  document.addEventListener("pointerdown", (e) => { if (pinned && !nav.contains(targetEl(e))) set(false, false); });
  document.addEventListener("keydown", (e) => { if (keyOf(e) === "Escape" && pinned) set(false, true); });
}

/** Home: Free / Pro audience toggle. */
export function initAudience(): void {
  for (const group of qa("[data-audience-toggle]")) {
    const root = group.closest<HTMLElement>("[data-audience]");
    for (const b of qa("button[data-set-audience]", group)) b.addEventListener("click", () => {
      const apply = () => {
        if (root) root.dataset.audience = b.dataset.setAudience;
        for (const o of qa("button", group)) o.setAttribute("aria-pressed", String(o === b));
      };
      if (document.startViewTransition && !reducedMotion()) document.startViewTransition(apply); else apply();
    });
  }
}

/** Copy buttons with a live region and a toast. */
export function initCopy(): void {
  const clip = navigator.clipboard;
  if (!clip) return;
  const live = q("[data-copy-live]");
  const toast = q("[data-toast]");
  const text = toast ? q("span", toast) : null;
  let t = 0;
  const show = (msg: string) => {
    if (live) live.textContent = msg;
    if (text) text.textContent = msg;
    toast?.classList.add("is-on");
    window.clearTimeout(t); t = window.setTimeout(() => toast?.classList.remove("is-on"), TOAST_MS);
  };
  idle(() => { for (const b of qa("button[data-copy]")) b.hidden = false; });
  document.addEventListener("click", (e) => {
    const btn = closestOf(e, "button[data-copy]") as HTMLButtonElement | null;
    if (!btn) return;
    const label = q(".copy__label", btn);
    clip.writeText(btn.dataset.copy ?? "").then(() => {
      btn.dataset.state = "copied"; if (label) label.textContent = "Copied"; show("Copied to clipboard");
      window.setTimeout(() => { delete btn.dataset.state; if (label) label.textContent = "Copy"; if (live) live.textContent = ""; }, COPIED_MS);
    }, () => show("Copy failed — select the text instead"));
  });
}
