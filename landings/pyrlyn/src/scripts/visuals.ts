// rtok / ketch product visuals. Illustrative only. Reduced motion: final states, no timers;
// the scroll-scrubbed ones render at p = 1.
import { cssVar, idle, mq, passive, q, qa, qq, REDUCE_MOTION, reducedMotion, setStyle } from "./dom.ts";

/** One rAF-throttled scroll/resize loop shared by the scroll-scrubbed visuals (no scroll-jacking). */
const scrubSubs: (() => void)[] = [];
let scrubFrame = 0;

function onScrub(fn: () => void): void {
  if (scrubSubs.length === 0) {
    const queue = () => { if (scrubFrame === 0) scrubFrame = window.requestAnimationFrame(() => { scrubFrame = 0; for (const f of scrubSubs) f(); }); };
    window.addEventListener("scroll", queue, passive); window.addEventListener("resize", queue, passive);
  }
  scrubSubs.push(fn);
}

/** 0 → 1 as the element travels from `start`·vh (entering low) to `end`·vh − height. */
function progress(el: Element, start: number, end: number): number {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const a = vh * start; const b = vh * end - r.height;
  return Math.min(1, Math.max(0, (a - r.top) / (a - b)));
}

const GRAPH_THRESHOLD = 0.4;

/** rtok: MCP code graph draws in once visible. */
export function initGraph(g: HTMLElement): void {
  if (reducedMotion()) return;
  g.classList.add("is-armed");
  const io = new IntersectionObserver((es) => {
    if (es[0].isIntersecting) { io.disconnect(); window.requestAnimationFrame(() => g.classList.add("is-drawn")); }
  }, { threshold: GRAPH_THRESHOLD });
  io.observe(g);
}

const Kind = { Kept: 0, Thinned: 1, Cut: 2 } as const;
type Kind = (typeof Kind)[keyof typeof Kind];

interface Particle { kind: Kind; sx: number; sy: number; w: number; bx: number; by: number }

// Token particles: a fixed seed keeps the picture stable across loads (Park–Miller generator).
const PARTICLE_COUNT = 240;
const SEED = 7;
const LCG_MULTIPLIER = 16807;
const LCG_MODULUS = 2147483647;
const KEPT_SHARE = 0.55;
const THINNED_SHARE = 0.72;
const MIN_WIDTH = 6;
const WIDTH_RANGE = 12;
const MAX_DPR = 2;
// Layout of the packed band and the archive corner, as shares of the canvas or in px.
const BAND_WIDTH = 0.62;
const BAND_LEFT = 0.08;
const ROW_H = 9;
const ARCHIVE_LEFT = 0.8;
const ARCHIVE_TOP = 0.72;
const ARCHIVE_COLS = 12;
const ARCHIVE_COL_W = 9;
const ARCHIVE_ROW_H = 8;
const ARCHIVE_LIFT = 20;
const THINNED_PACK_W = 0.35;
const KEPT_PACK_W = 0.8;
const BAND_TOP_OFFSET = 18;
const TOKEN_GAP = 3;
const BAND_PAD = 12;
const BAND_BG_TOP = 24;
const BAND_BG_LEFT = 0.06;
const BAND_BG_WIDTH = 0.66;
const BAND_BG_START = 0.5;
const BAND_ALPHA_BASE = 0.04;
const BAND_ALPHA_GAIN = 0.06;
const SCATTER_MARGIN = 10;
const KEPT_SHRINK = 0.2;
const THINNED_SHRINK = 0.65;
const CUT_SHRINK = 0.5;
const THINNED_ALPHA = 0.75;
const THINNED_FADE = 0.25;
const CUT_ALPHA = 0.9;
const CUT_FADE = 0.35;
const KEPT_ALPHA = 0.95;
const CUT_STROKE = 1.2;
const TOKEN_H = 5;
const THINNED_H = 4;
const THINNED_COLOR = "#7aa3b8";
const CYAN_FALLBACK = "#5CE1FF";
const CORAL_FALLBACK = "#FF6B4A";
/** Redraw only when progress moves at least this much. */
const PROGRESS_STEP = 0.002;
const PARTICLES_START = 0.95;
const PARTICLES_END = 0.35;
const HALF = 2;

/** Ease in-out cubic. */
const EASE_MID = 0.5;
const ease = (t: number) => (t < EASE_MID ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / HALF);

/** rtok: token particles scroll-scrubbed into a narrow context band, reversible. */
export function initParticles(root: HTMLElement): void {
  const reduce = mq(REDUCE_MOTION);
  const canvas = q<HTMLCanvasElement & HTMLElement>("[data-p-canvas]", root);
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;
  const out = q("[data-p-count]", root);
  const cyan = cssVar("--accent") || CYAN_FALLBACK;
  const coral = cssVar("--accent-2") || CORAL_FALLBACK;
  let seed = SEED;
  const rnd = () => { seed = (seed * LCG_MULTIPLIER) % LCG_MODULUS; return seed / LCG_MODULUS; };
  const ps: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => {
    const r = rnd();
    const p: Particle = { kind: r < KEPT_SHARE ? Kind.Kept : r < THINNED_SHARE ? Kind.Thinned : Kind.Cut, sx: rnd(), sy: rnd(), w: MIN_WIDTH + rnd() * WIDTH_RANGE, bx: 0, by: 0 };
    rnd(); // Kept for the same sequence as the original generator.
    return p;
  });
  const cut = ps.filter((p) => p.kind === Kind.Cut).length;
  let w = 0, h = 0, last = -1, rows = 1;
  const layout = () => {
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio > 0 ? window.devicePixelRatio : 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.trunc(w * dpr); canvas.height = Math.trunc(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Kept + thinned tokens pack into rows inside a narrow band; cut tokens go to the archive corner.
    const bandW = w * BAND_WIDTH; const x0 = w * BAND_LEFT;
    let x = x0, row = 0, ai = 0;
    for (const p of ps) {
      if (p.kind === Kind.Cut) {
        p.bx = w * ARCHIVE_LEFT + (ai % ARCHIVE_COLS) * ARCHIVE_COL_W;
        p.by = h * ARCHIVE_TOP + Math.floor(ai / ARCHIVE_COLS) * ARCHIVE_ROW_H - ARCHIVE_LIFT;
        ai++; continue;
      }
      const pw = p.kind === Kind.Thinned ? p.w * THINNED_PACK_W : p.w * KEPT_PACK_W;
      if (x + pw > x0 + bandW) { x = x0; row++; }
      p.bx = x; p.by = h / HALF - BAND_TOP_OFFSET + row * ROW_H; x += pw + TOKEN_GAP;
    }
    rows = row + 1;
    last = -1;
  };
  const draw = (p0: number) => {
    const t = ease(p0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = `rgba(92,225,255,${BAND_ALPHA_BASE + t * BAND_ALPHA_GAIN})`;
    const bh = rows * ROW_H + BAND_PAD;
    ctx.fillRect(w * BAND_BG_LEFT, h / HALF - BAND_BG_TOP, w * BAND_BG_WIDTH, bh + (h * BAND_BG_START - bh) * (1 - t));
    for (const p of ps) {
      const x = p.sx * (w - HALF * SCATTER_MARGIN) + SCATTER_MARGIN; const y = p.sy * (h - HALF * SCATTER_MARGIN) + SCATTER_MARGIN;
      const px = x + (p.bx - x) * t; const py = y + (p.by - y) * t;
      const pw = p.kind === Kind.Thinned ? p.w * (1 - THINNED_SHRINK * t) : p.kind === Kind.Kept ? p.w * (1 - KEPT_SHRINK * t) : p.w * (1 - CUT_SHRINK * t);
      ctx.globalAlpha = p.kind === Kind.Thinned ? THINNED_ALPHA - THINNED_FADE * t : p.kind === Kind.Cut ? CUT_ALPHA - CUT_FADE * t : KEPT_ALPHA;
      if (p.kind === Kind.Cut) { ctx.strokeStyle = coral; ctx.lineWidth = CUT_STROKE; ctx.strokeRect(px, py, pw, TOKEN_H); }
      else { ctx.fillStyle = p.kind === Kind.Kept ? cyan : THINNED_COLOR; ctx.fillRect(px, py, pw, p.kind === Kind.Kept ? TOKEN_H : THINNED_H); }
    }
    ctx.globalAlpha = 1;
    if (out) out.textContent = `−${Math.round(cut * t)}`;
  };
  const tick = () => {
    const p = reduce.matches ? 1 : progress(root, PARTICLES_START, PARTICLES_END);
    if (Math.abs(p - last) >= PROGRESS_STEP) { last = p; draw(p); }
  };
  new ResizeObserver(() => { layout(); tick(); }).observe(canvas);
  onScrub(tick);
  reduce.addEventListener("change", () => { last = -1; tick(); });
}

const ROUTE_SAMPLES = 400;
/** A sample must be this much closer (squared px) to replace the best match. */
const ROUTE_MIN_GAIN = 1;
/** Index of the install stop, which the rollback leg returns to. */
const INSTALL_STOP = 3;
const ROUTE_DESIGN_WIDTH = 1000;
const ROUTE_START = 0.85;
const ROUTE_END = 0.2;
const BACK_MARGIN = 0.02;
const BACK_END = 1.01;
const STOP_LEAD = 0.005;
const PERCENT = 100;

/** ketch: package chip travels the route on offset-path, stroke draws with scroll; rollback runs back. */
export function initRoute(route: HTMLElement): void {
  const reduce = mq(REDUCE_MOTION);
  const fit = qq("[data-route-fit]", route);
  const box = qq("[data-route-box]", route);
  const path = route.querySelector<SVGPathElement>("[data-route-path]")!;
  const tips = qa("[data-route-stop]", route);
  tips.forEach((t, k) => setStyle(t, "--k", String(k)));
  // Fraction of the route at which each stop is reached (nearest sample on the path).
  const len = path.getTotalLength();
  const stopsAt = tips.map((tip) => {
    const x = parseFloat(tip.style.left); const y = parseFloat(tip.style.top);
    let best = 0, bd = Number.MAX_VALUE;
    for (let i = 0; i <= ROUTE_SAMPLES; i++) {
      const pt = path.getPointAtLength((i / ROUTE_SAMPLES) * len);
      const dx = pt.x - x; const dy = pt.y - y;
      const d = dx * dx + dy * dy;
      if (d < bd - ROUTE_MIN_GAIN) { bd = d; best = i / ROUTE_SAMPLES; }
    }
    return best;
  });
  // The install stop is revisited at the very end (the rollback leg returns there).
  const backStart = stopsAt[INSTALL_STOP];
  const scale = () => setStyle(route, "--s", String(Math.min(1, fit.clientWidth / ROUTE_DESIGN_WIDTH)));
  new ResizeObserver(() => scale()).observe(fit); scale();
  const tick = () => {
    const p = reduce.matches ? 1 : progress(route, ROUTE_START, ROUTE_END);
    setStyle(box, "--dist", `${p * PERCENT}%`);
    setStyle(route, "--dash", String(1 - p));
    path.style.strokeDashoffset = String(1 - p);
    route.classList.toggle("is-back", p > backStart + BACK_MARGIN && p < BACK_END);
    tips.forEach((t, k) => t.classList.toggle("is-on", p + STOP_LEAD >= stopsAt[k]));
  };
  onScrub(tick); tick();
  reduce.addEventListener("change", tick);
}

export function initVisuals(): void {
  idle(() => {
    for (const g of qa("[data-graph]")) initGraph(g);
    for (const p of qa("[data-particles]")) initParticles(p);
    for (const r of qa("[data-route]")) initRoute(r);
  });
}
