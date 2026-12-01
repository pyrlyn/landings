// Page motion: hero stage tilt, card shine, still pages, scroll and step reveals, the lazy WebGL intro.
import { closestOf, cssVar, FINE_POINTER, html, mq, passive, q, qa, REDUCE_MOTION, reducedMotion, setStyle } from "./dom.ts";

/** Share of the remaining distance the stage tilt closes per frame. */
const LERP = 0.08;
/** The tilt keeps animating while the summed distance to the target exceeds this. */
const SETTLE_EPSILON = 0.0005;
/** Maximum tilt around the y and x axes, in degrees. */
const TILT_Y_DEG = 8;
const TILT_X_DEG = 6;
/** Pointer position is measured from the viewport center (0.5). */
const CENTER = 0.5;
/** Elements whose top is below this share of the viewport at load get a reveal. */
const REVEAL_FOLD = 0.92;
/** Delay before a revealed element gets its own transforms back, in ms. */
const REVEAL_RELEASE_MS = 1100;
/** Highest stagger index for revealed siblings. */
const REVEAL_MAX_STAGGER = 5;
/** How long the hero keeps the `intro` class, in ms. */
const INTRO_MS = 2200;
const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const DOCS_PATH = /\/docs(\/|$)/;

/** Hero stage: tilt + parallax layers ([data-depth]), lerped, rAF only while settling. Fine pointer + motion only. */
export function initStage(stage: HTMLElement): void {
  const reduce = mq(REDUCE_MOTION);
  const fine = mq(FINE_POINTER);
  const tilt = q(".stage__tilt", stage);
  const layers = qa("[data-depth]", stage);
  let tx = 0, ty = 0, cx = 0, cy = 0, frame = 0, visible = true;
  const tick = () => {
    cx += (tx - cx) * LERP; cy += (ty - cy) * LERP;
    const settling = Math.abs(tx - cx) + Math.abs(ty - cy) > SETTLE_EPSILON;
    setStyle(tilt, "--ry", `${cx * TILT_Y_DEG}deg`);
    setStyle(tilt, "--rx", `${-cy * TILT_X_DEG}deg`);
    for (const l of layers) {
      const raw = parseFloat(l.dataset.depth ?? "");
      const d = Number.isNaN(raw) ? 0 : raw;
      l.style.translate = `${-cx * d}px ${-cy * d}px`;
    }
    frame = settling ? window.requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (frame === 0) frame = window.requestAnimationFrame(tick); };
  const reset = () => { tx = 0; ty = 0; kick(); };
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (!visible) reset(); }).observe(stage);
  window.addEventListener("pointermove", (e) => {
    if (reduce.matches || !fine.matches || !visible) return;
    tx = e.clientX / window.innerWidth - CENTER;
    ty = e.clientY / window.innerHeight - CENTER;
    kick();
  }, passive);
  document.addEventListener("pointerleave", reset);
  reduce.addEventListener("change", () => {
    if (!reduce.matches) return;
    window.cancelAnimationFrame(frame); frame = 0; tx = 0; ty = 0; cx = 0; cy = 0;
    tilt?.style.removeProperty("--rx"); tilt?.style.removeProperty("--ry");
    for (const l of layers) l.style.translate = "";
  });
}

/** Cursor-follow shine on `.shine` cards (fine pointers only): sets --mx/--my, toggles html.has-shine. */
export function initShine(): void {
  const fine = mq(FINE_POINTER);
  const sync = () => { html().classList.toggle("has-shine", fine.matches); };
  sync();
  fine.addEventListener("change", sync);
  document.addEventListener("pointermove", (e) => {
    if (!fine.matches) return;
    const el = closestOf(e, ".shine");
    if (!el) return;
    const r = el.getBoundingClientRect();
    setStyle(el, "--mx", `${e.clientX - r.left}px`);
    setStyle(el, "--my", `${e.clientY - r.top}px`);
  }, passive);
}

/** Decorative loops pause (html.is-still) while the hero stage is off screen. */
export function initStill(): void {
  const root = html();
  const hero = q("[data-stage]");
  if (!hero || root.classList.contains("is-still")) return;
  new IntersectionObserver((es) => { root.classList.toggle("is-still", !es[0].isIntersecting); }).observe(hero);
}

const REVEAL_SELECTOR = "main .section__head, main .grid > li, main .grid > article, main .featured, main .showcase, main .prose, main .install-card, main .usage > .card, main .links > li, main .license, main .faq__item, main .steps > li, main .cta";

/** Scroll reveals: blocks below the fold rise in once; nothing on screen at load is hidden. Not on docs pages. */
export function initScrollReveal(): void {
  const reduce = mq(REDUCE_MOTION);
  if (reduce.matches || !("IntersectionObserver" in window) || q(".docs__main")) return;
  const vh = window.innerHeight;
  const els = qa(REVEAL_SELECTOR).filter((el) => !el.closest(".hero") && el.getBoundingClientRect().top > vh * REVEAL_FOLD);
  if (els.length === 0) return;
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) {
      const el = e.target as HTMLElement;
      el.classList.add("is-in"); io.unobserve(el);
      // Hand the element back to its own hover transforms once it has landed.
      window.setTimeout(() => { el.classList.remove("rv", "is-in"); el.style.removeProperty("--rv-i"); }, REVEAL_RELEASE_MS);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  for (const el of els) {
    const sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    setStyle(el, "--rv-i", `${Math.min(sib, REVEAL_MAX_STAGGER)}`);
    el.classList.add("rv");
    io.observe(el);
  }
  reduce.addEventListener("change", () => { if (reduce.matches) for (const el of els) el.classList.add("is-in"); });
}

/** Step rails (.gs__step, .rail__step): reveal once in view, only when motion is allowed. */
export function initStepReveal(): void {
  const reduce = mq(REDUCE_MOTION);
  const steps = qa(".gs__step, .rail__step");
  if (steps.length === 0 || reduce.matches || !("IntersectionObserver" in window)) return;
  html().classList.add("js-reveal");
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }, { rootMargin: "0px 0px -10% 0px" });
  for (const s of steps) io.observe(s);
  reduce.addEventListener("change", () => { if (reduce.matches) for (const s of steps) s.classList.add("is-in"); });
}

/** Hero stage tilt and the WebGL intro sweep (pages with a hero, not docs). The intro chunk loads only here. */
export function initHero(): void {
  if (DOCS_PATH.test(window.location.pathname)) return;
  const stage = q("[data-stage]");
  if (stage) initStage(stage);
  const root = html();
  const hero = q(".hero");
  if (hero && !reducedMotion() && root.classList.contains("intro") && hero.getBoundingClientRect().bottom >= 0) {
    window.setTimeout(() => root.classList.remove("intro"), INTRO_MS);
    if (HEX_COLOR.test(cssVar("--accent")) && HEX_COLOR.test(cssVar("--accent-2"))) {
      window.requestAnimationFrame(() => { void import("./intro.ts").then((m) => m.playIntro()); });
    }
  } else root.classList.remove("intro");
}
