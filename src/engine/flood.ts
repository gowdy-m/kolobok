import { W, H } from '../sizes';

export interface Region { m: Uint8Array; count: number; bb: { x0: number; y0: number; x1: number; y1: number } }

/** If the tap lands on ink, look nearby for paper. */
export function findSeed(x: number, y: number, wall: Uint8Array): [number, number] | null {
  if (!wall[y * W + x]) return [x, y];
  for (let r = 1; r <= 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
    if (!wall[ny * W + nx]) return [nx, ny];
  }
  return null;
}

/** Scanline flood fill bounded by ink, then grown 3px under the ink so no white halo shows. */
export function region(sx: number, sy: number, wall: Uint8Array): Region {
  const m = new Uint8Array(W * H); const st: number[] = [sx, sy];
  let x0 = sx, x1 = sx, y0 = sy, y1 = sy, count = 0;
  while (st.length) {
    const y = st.pop()!; let x = st.pop()!; let i = y * W + x;
    if (m[i] || wall[i]) continue;
    while (x > 0 && !wall[i - 1] && !m[i - 1]) { x--; i--; }
    let up = false, dn = false;
    while (x < W && !wall[i] && !m[i]) {
      m[i] = 1; count++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (y > 0) { const u = i - W; if (!wall[u] && !m[u]) { if (!up) { st.push(x, y - 1); up = true; } } else up = false; }
      if (y < H - 1) { const d = i + W; if (!wall[d] && !m[d]) { if (!dn) { st.push(x, y + 1); dn = true; } } else dn = false; }
      x++; i++;
    }
  }
  x0 = Math.max(0, x0 - 3); y0 = Math.max(0, y0 - 3); x1 = Math.min(W - 1, x1 + 3); y1 = Math.min(H - 1, y1 + 3);
  for (let pass = 0; pass < 3; pass++) {
    const add: number[] = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x; if (m[i] || !wall[i]) continue;
      if ((x > 0 && m[i - 1]) || (x < W - 1 && m[i + 1]) || (y > 0 && m[i - W]) || (y < H - 1 && m[i + W])) add.push(i);
    }
    for (const i of add) m[i] = 1;
  }
  return { m, count, bb: { x0, y0, x1, y1 } };
}
