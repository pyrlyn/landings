// Per-product copy for the product page hero and feature cards.


/** Icon per feature card, cycled. */
export const ICON_SETS: Record<string, string[]> = {
  rtok: ["plug", "terminal", "undo", "graph", "layers", "chart", "box", "eye"],
  cox: ["stream", "shield", "undo", "coin", "layers", "terminal", "editor", "eye"],
  ketch: ["download", "shield", "app", "tree", "history", "lock", "plug", "box"],
  runa: ["chart", "cloud", "graph", "plug", "eye", "stream", "layers", "box"],
  mailune: ["shield", "sparkle", "lock", "app", "cloud", "key", "eye", "box"],
  weft: ["editor", "layers", "tree", "key", "undo", "plug", "eye", "box"],
  swarfr: ["box", "layers", "tree", "history", "eye", "graph", "lock", "chart"],
  aulo: ["stream", "sparkle", "terminal", "plug", "cloud", "layers", "eye", "box"],
  scull: ["terminal", "app", "editor", "eye", "box", "layers", "plug", "tree"],
  kerf: ["editor", "graph", "shield", "plug", "box", "layers", "tree", "eye"],
  stator: ["layers", "bolt", "eye", "box", "key", "plug", "tree", "chart"],
  bindsmith: ["app", "plug", "layers", "eye", "lock", "shield", "box", "tree"],
};

/** Alt text of each product's hero art. */
export const HERO_ALT: Record<string, string> = {
  rtok: "Abstract 4 by 4 grid of glass cubes: cyan cubes kept, dim cubes thinned, dashed coral outlines cut.",
  cox: "Abstract interlocking glass rings glowing lime green on a dark background.",
  ketch: "Abstract floating glass app window listing verified packages, with glass spheres around it.",
  runa: "The runa mark: a geometric rune stave with an ember glowing at its base, on warm charcoal glass.",
  mailune: "Abstract glass envelope sealed with a blue dot, floating over stacked glass message rows.",
  weft: "Abstract woven glass: indigo warp threads crossed by gold weft threads, with a screen tree of nodes pinned on the crossings.",
  swarfr: "Abstract helical metal shavings in straw-to-blue temper colours, curling off a glass block.",
  aulo: "Abstract rose and mint sound waves rippling out of a glass reed pipe.",
  scull: "Abstract ivory terminal window with a phosphor-green cursor, crossed by an oar stroke rippling on dark water.",
  kerf: "Abstract laser-cut plywood panels with chartreuse cut lines and slotted plugin tabs.",
  stator: "The stator mark: an indigo stator ring with a type bracket on the left and machine-code bit ticks on the right.",
  bindsmith: "The bindsmith multi-tool mark on its ink tile, with six platform chips fanned around it in copper and azure.",
};

/** Per-product floating chips on the hero stage (static markup). */
export const HERO_CHIPS: Record<string, string> = {
  rtok: `<div class="layer pos-a" data-depth="40" aria-hidden="true"><div class="chip glass glass--thick delta-pill float"><span class="delta-pill__sym">Δ</span><span><strong>Δtok <span class="delta-pill__num">−7 / 16</span></strong><small>illustration · every saving is a ledger row</small></span></div></div><div class="layer pos-b" data-depth="56" aria-hidden="true"><div class="chip glass glass--thick float float--slow"><ul class="legend"><li><i class="k"></i>kept</li><li><i class="t"></i>thinned</li><li><i class="c"></i>cut · <code>rtok expand &lt;id&gt;</code></li></ul></div></div>`,
  cox: `<div class="layer pos-b" data-depth="48"><div class="chip glass glass--thick status-card float"><div class="status-row"><span>Status</span><span style="display:inline-flex;align-items:center;gap:8px"><span class="status-led" aria-hidden="true"></span><b>Active development</b></span></div><div class="status-row"><span>APIs</span><b>Not yet stable</b></div><div class="status-row"><span>Release</span><b>No stable release yet</b></div><div class="status-row"><span>Surfaces</span><b>TUI · headless · ACP · MCP</b></div></div></div>`,
  runa: `<div class="layer pos-c" data-depth="48" aria-hidden="true"><div class="chip glass glass--thick term-chip float"><span><span class="dim">$</span> runa fit --recommend --use code</span><span class="ok">✓ memory + speed forecast · before any download</span><span><span class="dim">$</span> <span class="caret"></span></span></div></div>`,
  weft: `<div class="layer pos-c" data-depth="48" aria-hidden="true"><div class="chip glass glass--thick term-chip weft-chip float"><span><span class="dim">&lt;</span>button <span class="weft-chip__attr">id</span>=<span class="weft-chip__val">"go"</span> <span class="weft-chip__attr">variant</span>=<span class="weft-chip__val">"primary"</span><span class="dim">/&gt;</span></span><span class="ok">✓ valid against the catalog · patch by id</span><span><span class="dim">$</span> weft validate --strict <span class="caret"></span></span></div></div>`,
  swarfr: `<div class="layer pos-b" data-depth="48" aria-hidden="true"><div class="chip glass glass--thick swarf-gauge float"><span class="swarf-gauge__label">Two fresh targets · 587-crate workspace</span><span class="swarf-gauge__row"><span>before</span><i style="--w:100%"></i><b>3.63 GiB</b></span><span class="swarf-gauge__row swarf-gauge__row--after"><span>after</span><i style="--w:25.6%"></i><b>0.93 GiB</b></span><small>blocks on disk · 0 units rebuilt (docs/bench.md)</small></div></div>`,
  aulo: `<div class="layer pos-c" data-depth="48" aria-hidden="true"><div class="chip glass glass--thick aulo-chip float"><span class="aulo-chip__wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span><strong>aulod</strong><small>voice · shell · apps · browser · MCP</small></span></div></div>`,
  scull: `<div class="layer pos-c" data-depth="48" aria-hidden="true"><div class="chip glass glass--thick term-chip float"><span><span class="dim">$</span> just check</span><span class="ok">✓ builds · lints · tests the workspace</span><span><span class="dim">$</span> <span class="caret"></span></span></div></div>`,
  kerf: `<div class="layer pos-c" data-depth="48" aria-hidden="true"><div class="chip glass glass--thick term-chip kerf-chip float"><span><span class="dim">[plugin]</span> permissions = manifest</span><span class="ok">✓ sandboxed WASM · cannot spawn processes</span><span><span class="dim">core →</span> LSP · DAP</span></div></div>`,
  stator: `<div class="layer pos-c" data-depth="48" aria-hidden="true"><div class="chip glass glass--thick term-chip float"><span><span class="dim">$</span> stator explain app.ts</span><span class="ok">static · dynamic · error · not-yet</span><span><span class="dim">$</span> <span class="caret"></span></span></div></div>`,
  bindsmith: `<div class="layer pos-c" data-depth="48" aria-hidden="true"><div class="chip glass glass--thick bs-chips float"><small>bindsmith.yaml → six platforms</small><span class="bs-chips__row"><b>Android</b><b>iOS</b><b>macOS</b><b>Windows</b><b>Linux</b><b>Web</b></span></div></div>`,
  ketch: `<div class="layer pos-c" data-depth="48" aria-hidden="true"><div class="chip glass glass--thick term-chip float"><span><span class="dim">$</span> ketch install BurntSushi/ripgrep</span><span class="ok">✓ SHA-256 verified · linked onto PATH</span><span><span class="dim">$</span> <span class="caret"></span></span></div></div>`,
};
