// Light sweep: one WebGL pass, about 1.6 s, then the canvas is removed. Mounted on <body> as a fixed
// full-viewport layer so the sweep extends past the hero. Loaded by the site bundle only when motion
// is allowed and the hero is on screen; the page is fully visible without it.
import { cssVar } from "./dom.ts";

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

// Domain-warped value noise in the page accents, carried by a ring that expands from the hero art.
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec3 a;uniform vec3 b;uniform vec2 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,s=.5;for(int k=0;k<4;k++){v+=s*n(p);p*=2.03;s*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r;vec2 q=(gl_FragCoord.xy-o*r)/r.y;
 float d=length(q);
 float e=1.-pow(1.-clamp(t/1.5,0.,1.),3.);
 float R=e*1.9;
 float w=fbm(q*3.+vec2(t*.6,-t*.4)+fbm(q*2.-t*.3));
 float ring=exp(-pow((d-R+(w-.5)*.18)*9.,2.));
 float wake=smoothstep(R,0.,d)*.22*(1.-e);
 float fade=1.-smoothstep(1.,1.6,t);
 vec3 c=mix(a,b,smoothstep(.25,.85,w+uv.x*.3));
 float al=(ring*.9+wake*w)*fade;
 gl_FragColor=vec4(c*al,al);
}`;

/** The canvas renders at half resolution, capped at this device pixel ratio. */
const MAX_DPR = 1.5;
const RESOLUTION_SHARE = 0.5;
/** The sweep stops after this many seconds. */
const DURATION_S = 1.65;
const MS_PER_S = 1000;
const HEX_RADIX = 16;
const CHANNEL_MAX = 255;
/** Start offsets of the r, g and b pairs in "#rrggbb". */
const CHANNEL_OFFSETS = [1, 3, 5];
const CHANNEL_DIGITS = 2;
const CENTER = 0.5;
const HALF = 2;

const rgb = (hex: string): number[] => CHANNEL_OFFSETS.map((i) => parseInt(hex.slice(i, i + CHANNEL_DIGITS), HEX_RADIX) / CHANNEL_MAX);

export function playIntro(): void {
  const hero = document.querySelector<HTMLElement>(".hero");
  if (hero) play(hero, cssVar("--accent"), cssVar("--accent-2"));
}

function play(hero: HTMLElement, accent: string, accent2: string): void {
  const cv = document.createElement("canvas");
  cv.className = "intro-gl";
  cv.setAttribute("aria-hidden", "true");
  const gl = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true, powerPreference: "low-power" });
  if (!gl) return;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr);
  if (gl.getProgramParameter(pr, gl.LINK_STATUS) !== true) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  // One oversized triangle covers the whole viewport.
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = (k: string) => gl.getUniformLocation(pr, k);
  gl.uniform3fv(u("a"), rgb(accent));
  gl.uniform3fv(u("b"), rgb(accent2));

  // Half resolution is plenty for a soft glow and keeps the fill cost low on large screens.
  const dpr = window.devicePixelRatio > 0 ? window.devicePixelRatio : 1;
  const scale = Math.min(dpr, MAX_DPR) * RESOLUTION_SHARE;
  const bw = window.innerWidth;
  const bh = window.innerHeight;
  cv.width = Math.max(1, Math.round(bw * scale));
  cv.height = Math.max(1, Math.round(bh * scale));
  gl.viewport(0, 0, cv.width, cv.height);
  gl.uniform2f(u("r"), cv.width, cv.height);
  const art = hero.querySelector(".stage")?.getBoundingClientRect(); // viewport coords, match the fixed canvas
  const ox = art ? (art.left + art.width / HALF) / bw : CENTER;
  const oy = art ? 1 - (art.top + art.height / HALF) / bh : CENTER;
  gl.uniform2f(u("o"), ox, oy);
  document.body.append(cv);

  // One-shot: if the hero leaves the viewport (anchor nav, back/forward, scroll) the sweep is dropped,
  // not paused, so no frozen half-grown ring stays over other sections.
  let raf = 0;
  let t0 = 0;
  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true; window.cancelAnimationFrame(raf); io.disconnect();
    document.removeEventListener("visibilitychange", onVis); cv.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  const onVis = () => { if (document.hidden) stop(); };
  const io = new IntersectionObserver((es) => { if (!es[0].isIntersecting) stop(); });
  io.observe(hero);
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("hashchange", stop, { once: true });
  window.addEventListener("popstate", stop, { once: true });
  const frame = (now: number) => {
    if (stopped) return;
    if (t0 === 0) t0 = now;
    const elapsed = (now - t0) / MS_PER_S;
    if (elapsed > DURATION_S) stop();
    else {
      gl.uniform1f(u("t"), elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = window.requestAnimationFrame(frame);
    }
  };
  raf = window.requestAnimationFrame(frame);
}
