// Team group photo motion: one-time entrance (fade, scale .96 -> 1, blur out) and a scroll parallax of the
// photo layer inside its clipped frame. CSS view timeline when supported, else rAF only while on screen.
// Reduced motion: no entrance, no parallax (static photo, final state).
import { passive, q, reducedMotion } from "./dom.ts";

const REVEAL_THRESHOLD = 0.15;
/** Parallax travel as a share of the frame height. */
const PARALLAX_SHARE = 0.12;
const HALF = 2;

export function initTeamPhoto(): void {
  const root = q("[data-team-photo]");
  const frame = root && q("[data-team-frame]", root);
  const layer = root && q("[data-team-layer]", root);
  if (!root || !frame || !layer) return;
  const ds = root.dataset;
  if (reducedMotion()) { ds.state = "in"; return; }
  ds.state = "armed";
  const reveal = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { window.requestAnimationFrame(() => { ds.state = "in"; }); reveal.disconnect(); }
  }, { threshold: REVEAL_THRESHOLD });
  reveal.observe(root);
  if (typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()")) { ds.parallax = "css"; return; }
  let visible = false;
  let raf = 0;
  const tick = () => {
    if (raf === 0) raf = window.requestAnimationFrame(() => {
      raf = 0;
      const r = frame.getBoundingClientRect();
      const h = window.innerHeight;
      const p = (r.top + r.height / HALF - h / HALF) / (h / HALF + r.height / HALF);
      layer.style.transform = `translate3d(0, ${-p * PARALLAX_SHARE * r.height}px, 0)`;
    });
  };
  new IntersectionObserver((es) => {
    visible = es[0].isIntersecting;
    layer.style.willChange = visible ? "transform" : "";
    if (visible) tick();
  }).observe(frame);
  window.addEventListener("scroll", () => { if (visible) tick(); }, passive);
}
