// Terminal demo controller. The markup is server-rendered in its final state; this types it out
// line by line with Pause / Replay.
import { idle, mq, onVisible, q, qa, REDUCE_MOTION, reducedMotion } from "./dom.ts";

/** Pause before the first character of a line, in ms. */
const FIRST_CHAR_MS = 380;
/** Per-character delay: base plus a random jitter, in ms. */
const CHAR_BASE_MS = 24;
const CHAR_JITTER_MS = 38;
/** Pause after a typed line and after an output line, in ms. */
const TYPED_LINE_MS = 260;
const OUTPUT_LINE_MS = 110;
const VISIBLE_THRESHOLD = 0.35;

export class Terminal {
  private readonly lines: HTMLElement[];
  private readonly ctl: HTMLElement | null;
  private readonly typed: (HTMLElement | null)[];
  private readonly full: string[];
  private timer = 0;
  private i = 0;
  private c = 0;
  private playing = false;
  private done = false;

  constructor(term: HTMLElement) {
    this.lines = qa(".term__line", term);
    this.ctl = q("[data-term-ctl]", term);
    this.typed = this.lines.map((l) => q(".term__typed", l));
    this.full = this.typed.map((t) => t?.textContent ?? "");
    if (this.ctl) { this.ctl.hidden = false; this.setCtl(); this.ctl.addEventListener("click", () => this.onCtl()); }
  }

  private showAll(): void {
    this.lines.forEach((l, k) => { l.removeAttribute("data-hide"); const t = this.typed[k]; if (t) t.textContent = this.full[k]; });
  }

  private setCtl(): void { if (this.ctl) this.ctl.textContent = this.playing ? "Pause" : this.done ? "Replay" : "Play"; }

  private step(): void {
    if (!this.playing) return;
    if (this.i >= this.lines.length) { this.playing = false; this.done = true; this.setCtl(); return; }
    const t = this.typed[this.i];
    this.lines[this.i].removeAttribute("data-hide");
    if (t && this.c <= this.full[this.i].length) {
      t.textContent = this.full[this.i].slice(0, this.c++);
      this.timer = window.setTimeout(() => this.step(), this.c === 1 ? FIRST_CHAR_MS : Math.trunc(CHAR_BASE_MS + Math.random() * CHAR_JITTER_MS));
      return;
    }
    this.i++; this.c = 0;
    this.timer = window.setTimeout(() => this.step(), t ? TYPED_LINE_MS : OUTPUT_LINE_MS);
  }

  private start(): void {
    window.clearTimeout(this.timer); this.i = 0; this.c = 0; this.done = false; this.playing = true;
    this.lines.forEach((l, k) => { l.setAttribute("data-hide", ""); const t = this.typed[k]; if (t) t.textContent = ""; });
    this.setCtl(); this.step();
  }

  private onCtl(): void {
    if (this.playing) { this.playing = false; window.clearTimeout(this.timer); this.setCtl(); }
    else if (this.done || this.i === 0) this.start();
    else { this.playing = true; this.setCtl(); this.step(); }
  }

  /** Start, or show the final state under reduced motion. */
  play(): void { if (reducedMotion()) { this.showAll(); this.done = true; this.setCtl(); } else if (!this.playing) this.start(); }

  /** If typing, jump to the end. */
  stop(): void { if (this.playing) this.settle(); }

  /** Always jump to the end. */
  settle(): void { this.playing = false; window.clearTimeout(this.timer); this.showAll(); this.done = true; this.setCtl(); }
}

/** Terminals type out once when scrolled into view (cox scenes drive their own). */
export function initTerminals(): void {
  idle(() => {
    for (const el of qa("[data-term][data-term-auto]")) {
      const t = new Terminal(el);
      const m = mq(REDUCE_MOTION);
      if (m.matches) { t.play(); continue; }
      onVisible(el, VISIBLE_THRESHOLD, () => t.play());
      m.addEventListener("change", () => { if (m.matches) t.settle(); });
    }
  });
}
