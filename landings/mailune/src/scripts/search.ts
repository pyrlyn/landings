// Header search: Algolia over REST with the build's search-only key; without keys it shows
// "not available yet" and makes no requests.
import { html, keyOf, mq, noScroll, qa, qq, related, targetEl } from "./dom.ts";

interface Hit { title: string; section: string; url: string; accent: string | null }
type Provider = (q: string, signal: AbortSignal) => Promise<Hit[]>;

const HITS_PER_PAGE = 8;
const DEFAULT_INDEX = "pyrlyn";
/** Typing pause before a query is sent, in ms. */
const DEBOUNCE_MS = 150;
/** At or below this width an open search locks page scroll. */
const SEARCH_LOCK = "(max-width: 639px)";

const esc = (s: string): string => s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;");

/** Title with every case-insensitive occurrence of `q` wrapped in <mark>. */
export function highlight(text: string, q: string): string {
  const n = q.trim().toLowerCase();
  if (n.length === 0) return esc(text);
  const low = text.toLowerCase();
  let out = "";
  let i = 0;
  let j = low.indexOf(n);
  while (j !== -1) {
    if (j > i) out += esc(text.slice(i, j));
    out += "<mark>" + esc(text.slice(j, j + n.length)) + "</mark>";
    i = j + n.length;
    j = low.indexOf(n, i);
  }
  if (i < text.length) out += esc(text.slice(i));
  return out;
}

interface AlgoliaHit { objectID: string; title?: string; section?: string; product?: string; url?: string; accent?: string }

function algolia(appId: string, key: string, index: string): Provider {
  const endpoint = `https://${appId}-dsn.algolia.net/1/indexes/${encodeURIComponent(index)}/query`;
  return (query, signal) =>
    fetch(endpoint, {
      method: "POST",
      signal,
      headers: { "X-Algolia-Application-Id": appId, "X-Algolia-API-Key": key },
      body: JSON.stringify({ query, hitsPerPage: HITS_PER_PAGE }),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject("Algolia " + res.status)))
      .then((data: { hits: AlgoliaHit[] }) =>
        data.hits.map((h) => ({ title: h.title ?? h.objectID, section: h.section ?? h.product ?? "", url: h.url ?? "#", accent: h.accent ?? null })),
      );
}

function isTyping(el: Element | null): boolean {
  if (!el || !el.tagName) return false;
  const tag = el.tagName;
  return (el as HTMLElement).isContentEditable === true || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

export function initSearch(): void {
  for (const root of qa("[data-search]")) {
    const input = qq<HTMLInputElement>("#search-input", root);
    const btn = qq(".search__btn", root);
    const cancel = qq(".search__cancel", root);
    const panel = qq("#search-results", root);
    const appId = root.dataset.appId; const key = root.dataset.searchKey;
    const provider = appId && key ? algolia(appId, key, root.dataset.index || DEFAULT_INDEX) : null;
    let open = false;
    let kind: "idle" | "off" | "error" | "hits" = "idle";
    let hits: Hit[] = [];
    let lastQ = "";
    let active = -1;
    let ctrl: AbortController | null = null;
    let timer = 0;
    const empty = (t: string, err = false) => `<p class="search__empty${err ? " search__empty--error" : ""}" role="option" aria-disabled="true">${t}</p>`;
    const draw = () => {
      const shown = open && kind !== "idle";
      root.dataset.open = String(open);
      btn.setAttribute("aria-expanded", String(open));
      input.setAttribute("aria-expanded", String(shown));
      input.tabIndex = open ? 0 : -1; cancel.tabIndex = input.tabIndex;
      if (shown && active >= 0) input.setAttribute("aria-activedescendant", `search-opt-${active}`); else input.removeAttribute("aria-activedescendant");
      panel.hidden = !shown;
      if (!shown) panel.dataset.visible = "false"; else window.requestAnimationFrame(() => { panel.dataset.visible = "true"; });
      let body = "";
      if (kind === "off") body = empty("Search isn’t available yet.");
      else if (kind === "error") body = empty("Search is unavailable right now. Try again later.", true);
      else if (kind === "hits") {
        if (hits.length === 0) body = empty(`No results for “${esc(lastQ)}”`);
        else hits.forEach((h, i) => {
          body += `<a id="search-opt-${i}" class="search__row" role="option" aria-selected="${i === active}" href="${esc(h.url)}"`;
          if (h.accent) body += ` style="--row-accent:${esc(h.accent)}"`;
          body += `><span class="search__icon" aria-hidden="true"></span><span class="search__title">${highlight(h.title, lastQ)}</span><span class="search__section">${esc(h.section)}</span></a>`;
        });
      }
      panel.innerHTML = body;
      if (active >= 0) document.getElementById(`search-opt-${active}`)?.scrollIntoView({ block: "nearest" });
    };
    const reset = () => { window.clearTimeout(timer); ctrl?.abort(); kind = "idle"; active = -1; draw(); };
    const query = (qs: string) => {
      ctrl?.abort();
      if (!provider) { kind = "off"; active = -1; draw(); return; }
      const c = new AbortController(); ctrl = c;
      provider(qs, c.signal).then((res) => {
        if (!c.signal.aborted && open) { kind = "hits"; hits = res; lastQ = qs; active = res.length === 0 ? -1 : 0; draw(); }
      }, (e) => {
        if (!c.signal.aborted) { kind = "error"; lastQ = qs; active = -1; console.warn("[search]", e); draw(); }
      });
    };
    const schedule = (raw: string) => {
      window.clearTimeout(timer);
      const qs = raw.trim();
      if (qs.length === 0) { reset(); return; }
      timer = window.setTimeout(() => query(qs), DEBOUNCE_MS);
    };
    const doOpen = () => {
      input.focus(noScroll);
      if (open) return;
      open = true;
      if (mq(SEARCH_LOCK).matches) html().classList.add("search-lock");
      draw();
    };
    const close = (focusBtn = true) => {
      if (!open) return;
      open = false; reset(); html().classList.remove("search-lock");
      if (focusBtn) btn.focus();
    };
    btn.addEventListener("click", doOpen);
    cancel.addEventListener("click", () => { input.value = ""; close(); });
    input.addEventListener("focus", () => { if (!open) doOpen(); });
    input.addEventListener("input", () => schedule(input.value));
    input.addEventListener("keydown", (e) => {
      const list = kind === "hits" ? hits : [];
      const k = e.key;
      if (k === "Escape") { e.preventDefault(); if (input.value) { input.value = ""; reset(); } else close(); }
      else if ((k === "ArrowDown" || k === "ArrowUp") && list.length > 0) {
        e.preventDefault(); active = (active + (k === "ArrowDown" ? 1 : -1) + list.length) % list.length; draw();
      } else if (k === "Enter" && active >= 0 && list[active]?.url) {
        e.preventDefault(); window.location.href = list[active].url;
      }
    });
    root.addEventListener("focusout", (e) => { const next = related(e); if (next && root.contains(next)) return; if (!input.value) close(false); });
    document.addEventListener("pointerdown", (e) => { if (open && !root.contains(targetEl(e)) && !input.value) close(false); });
    document.addEventListener("keydown", (e) => {
      const k = keyOf(e).toLowerCase(); const m = e as KeyboardEvent;
      const hot = (k === "/" && !m.metaKey && !m.ctrlKey && !m.altKey) || (k === "k" && (m.metaKey || m.ctrlKey));
      if (!hot || isTyping(targetEl(e))) return;
      e.preventDefault(); doOpen();
    });
    if (input.value) { doOpen(); schedule(input.value); }
  }
}
