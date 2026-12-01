// Bento packing for the docs overview: dense first-fit; tiles grow right into free cells so no row ends with a hole.

export interface Tile { w: number; h: number; r: number; c: number }

export function pack(want: [number, number][], cols: number): Tile[] {
  const grid = new Set<string>();
  const key = (r: number, c: number) => `${r},${c}`;
  const free = (r: number, c: number) => !grid.has(key(r, c));
  const out: Tile[] = want.map(([w, h]) => ({ w, h, r: 0, c: 0 }));
  for (const t of out) {
    t.w = Math.min(t.w, cols);
    let placed = false;
    for (let r = 0; !placed; r++) {
      for (let c = 0; c <= cols - t.w && !placed; c++) {
        let ok = true;
        for (let dr = 0; dr < t.h; dr++) for (let dc = 0; dc < t.w; dc++) if (ok) ok = free(r + dr, c + dc);
        if (ok) {
          for (let dr = 0; dr < t.h; dr++) for (let dc = 0; dc < t.w; dc++) grid.add(key(r + dr, c + dc));
          t.r = r;
          t.c = c;
          placed = true;
        }
      }
    }
  }
  for (const t of out) {
    const rows = Array.from({ length: t.h }, (_, i) => i);
    while (t.c + t.w < cols && rows.every((dr) => free(t.r + dr, t.c + t.w))) {
      for (const dr of rows) grid.add(key(t.r + dr, t.c + t.w));
      t.w++;
    }
  }
  return out;
}
