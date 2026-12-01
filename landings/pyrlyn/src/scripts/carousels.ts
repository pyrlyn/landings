// Cox scenes (tabs + perspective panels) and the home ring carousel with hotspots.
import { closestOf, keyOf, mq, noScroll, onVisible, q, qa, REDUCE_MOTION, setStyle } from "./dom.ts";
import { Terminal } from "./terminal.ts";

const SCENE_VISIBLE_THRESHOLD = 0.35;
const RING_AUTO_MS = 4200;
const FULL_TURN_DEG = 360;
/** Titles in data-titles are joined with the ASCII unit separator. */
const TITLE_SEPARATOR = "\u001f";
/** The ring is not draggable at or below this width. */
const RING_NO_DRAG = "(max-width: 767px)";
/** Pointer travel before a press becomes a drag, in px. */
const DRAG_THRESHOLD_PX = 6;
/** Ring rotation per dragged pixel, in degrees. */
const DRAG_DEG_PER_PX = 0.35;
const HALF = 2;

const wrap = (k: number, n: number) => ((k % n) + n) % n;

/** Cox scenes: tabs + perspective panels; each panel types its own terminal. */
export function initScenes(): void {
  for (const r of qa("[data-scenes]")) {
    const tabs = qa("[role=tab]", r);
    const panels = qa("[data-scene]", r);
    const terms = panels.map((p) => { const t = q("[data-term]", p); return t ? new Terminal(t) : null; });
    let active = 0, prev = 0, seen = false;
    const render = () => {
      setStyle(q(".scenes__stage", r), "--active", String(active));
      tabs.forEach((t, i) => { const on = i === active; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
      panels.forEach((p, i) => {
        const on = i === active;
        p.classList.toggle("is-active", on); p.toggleAttribute("inert", !on); setStyle(p, "--off", `${Math.abs(i - active)}`);
      });
      if (seen) { if (prev !== active) terms[prev]?.stop(); terms[active]?.play(); }
      prev = active;
    };
    const go = (k: number, focus = false) => {
      active = wrap(k, panels.length === 0 ? 1 : panels.length); render();
      if (focus) tabs[active]?.focus();
    };
    r.classList.add("is-ready");
    tabs.forEach((t, i) => t.addEventListener("click", () => go(i)));
    panels.forEach((p, i) => p.addEventListener("click", () => go(i)));
    r.addEventListener("keydown", (e) => {
      const a = document.activeElement;
      const onTab = a?.getAttribute("role") === "tab" && r.contains(a);
      const key = keyOf(e);
      if (key === "ArrowRight" || key === "ArrowLeft") { e.preventDefault(); go(active + (key === "ArrowRight" ? 1 : -1), onTab); }
      if ((key === "Home" || key === "End") && (e.target as Element | null)?.getAttribute("role") === "tab") { e.preventDefault(); go(key === "Home" ? 0 : panels.length - 1, true); }
    });
    onVisible(r, SCENE_VISIBLE_THRESHOLD, () => { seen = true; render(); });
    render();
  }
}

/** Home ring carousel + hotspots. */
export function initRing(): void {
  for (const root of qa("[data-ring]")) {
    const stage = q("[data-ring-stage]", root);
    const track = q("[data-ring-track]", root);
    const items = qa("[data-ring-item]", root);
    const status = q("[data-ring-status]", root);
    const controls = q("[data-ring-controls]", root);
    const titles = (root.dataset.titles ?? "").split(TITLE_SEPARATOR);
    const n = items.length;
    const step = FULL_TURN_DEG / n;
    let index = 0, rot = 0, touched = false, timer = 0;
    const render = () => {
      setStyle(track, "--rot", `${rot}deg`);
      items.forEach((it, k) => it.classList.toggle("is-active", k === index));
      if (status) {
        status.textContent = `${titles[index] ?? ""} · ${index + 1} / ${titles.length}`;
        status.setAttribute("aria-live", touched ? "polite" : "off");
      }
    };
    /** Turn to slide `k` (any integer); `rot` accumulates so the ring never spins the long way. */
    const go = (k: number) => {
      const to = wrap(k, n);
      let delta = wrap(to - index, n);
      if (delta > n / HALF) delta -= n;
      rot += delta * step; index = to; render();
    };
    const takeOver = () => { touched = true; window.clearInterval(timer); };
    root.classList.add("is-ready");
    if (controls) controls.hidden = false;
    q("[data-ring-prev]", root)?.addEventListener("click", () => { takeOver(); go(index - 1); });
    q("[data-ring-next]", root)?.addEventListener("click", () => { takeOver(); go(index + 1); });
    root.addEventListener("keydown", (e) => {
      const key = keyOf(e);
      if (closestOf(e, ".hotspot") || (key !== "ArrowRight" && key !== "ArrowLeft")) return;
      e.preventDefault(); takeOver();
      go(index + (key === "ArrowRight" ? 1 : -1));
      const item = items[index];
      (item ? q(".ring__card", item) : null)?.focus(noScroll);
    });
    items.forEach((it, k) => it.addEventListener("focusin", () => { takeOver(); if (k !== index) go(k); }));
    let startX = 0, startRot = 0, dragRot = 0, dragging = false, moved = false;
    stage?.addEventListener("pointerdown", (e) => {
      if (mq(RING_NO_DRAG).matches || closestOf(e, ".hotspot")) return;
      dragging = true; moved = false; startX = e.clientX; startRot = rot; dragRot = rot;
    });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > DRAG_THRESHOLD_PX) { moved = true; takeOver(); stage?.classList.add("is-dragging"); }
      if (moved) { dragRot = startRot - dx * DRAG_DEG_PER_PX; setStyle(track, "--rot", `${dragRot}deg`); }
    });
    const end = () => {
      if (!dragging) return;
      dragging = false; stage?.classList.remove("is-dragging");
      if (moved) {
        // Snap the free drag angle to the nearest slide.
        const k = Math.round(dragRot / step);
        index = wrap(k, n); rot = k * step; render();
        window.setTimeout(() => { moved = false; }, 0);
      }
    };
    window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
    stage?.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    const m = mq(REDUCE_MOTION);
    const start = () => {
      window.clearInterval(timer);
      if (!touched && !m.matches) timer = window.setInterval(() => {
        if (!(document.hidden || root.matches(":hover") || root.contains(document.activeElement) ||
            q('.hotspot__dot[aria-expanded="true"]', root))) go(index + 1);
      }, RING_AUTO_MS);
    };
    m.addEventListener("change", start);
    start(); render();

    // Hotspots: one open at a time; Esc closes and returns focus; outside click closes.
    const dots = qa(".hotspot__dot", root);
    let open: string | null = null;
    const sync = () => {
      for (const b of dots) {
        const id = b.getAttribute("aria-controls"); const on = id === open;
        b.setAttribute("aria-expanded", String(on));
        const panel = id ? document.getElementById(id) : null;
        if (panel) panel.hidden = !on;
      }
    };
    for (const b of dots) b.addEventListener("click", () => { const id = b.getAttribute("aria-controls"); open = open === id ? null : id; sync(); });
    document.addEventListener("keydown", (e) => {
      if (keyOf(e) !== "Escape" || open == null) return;
      const dot = dots.find((d) => d.getAttribute("aria-controls") === open);
      open = null; sync(); dot?.focus();
    });
    document.addEventListener("click", (e) => { if (open != null && !closestOf(e, ".hotspot")) { open = null; sync(); } });
  }
}
