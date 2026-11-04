import { W, H, state, reduceMotion, type Swatch } from '../config';
import { pctx, tmp, tctx } from '../canvas';
import { wall } from './lineart';
import { pushUndo, queueSave } from './history';
import { burst } from '../fx/particles';
import { tone } from '../audio';

export interface Region { m: Uint8Array; count: number; bb: { x0: number; y0: number; x1: number; y1: number } }

const RAINBOW = ['#ff5e5e', '#ffb347', '#ffe66d', '#7bd88f', '#5ec8ff', '#a78bfa', '#ff7ab8'];

export const glitter: CanvasPattern = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 72;
  const x = c.getContext('2d')!;
  const gr = x.createLinearGradient(0, 0, 72, 72);
  gr.addColorStop(0, '#f6d365'); gr.addColorStop(0.5, '#d9a233'); gr.addColorStop(1, '#f6d365');
  x.fillStyle = gr; x.fillRect(0, 0, 72, 72);
  for (let i = 0; i < 70; i++) {
    x.fillStyle = ['#fff', '#fff6c9', '#ffe07a', '#b67b17'][i % 4];
    x.globalAlpha = 0.55 + Math.random() * 0.45;
    x.beginPath(); x.arc(Math.random() * 72, Math.random() * 72, Math.random() * 2.4 + 0.6, 0, Math.PI * 2); x.fill();
  }
  return pctx.createPattern(c, 'repeat')!;
})();

function styleFor(c: Swatch, bb: Region['bb']): string | CanvasGradient | CanvasPattern {
  if (c === 'glitter') return glitter;
  if (c === 'rainbow') {
    const gr = tctx.createLinearGradient(bb.x0, bb.y0, bb.x1 + 1, bb.y1 + 1);
    RAINBOW.forEach((s, i) => gr.addColorStop(i / (RAINBOW.length - 1), s));
    return gr;
  }
  return c;
}

/** If the tap lands on ink, look nearby for paper. */
export function findSeed(x: number, y: number): [number, number] | null {
  if (!wall[y * W + x]) return [x, y];
  for (let r = 1; r <= 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
    if (!wall[ny * W + nx]) return [nx, ny];
  }
  return null;
}

/** Scanline flood fill bounded by ink, then grown 3px under the ink so no white halo shows. */
export function region(sx: number, sy: number): Region {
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

/** Write a region into tmp as an opaque mask (cropped to its bounding box for speed). */
export function maskToTmp(r: Region): void {
  const { x0, y0, x1, y1 } = r.bb, w = x1 - x0 + 1, h = y1 - y0 + 1;
  const img = tctx.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) { const row = (y + y0) * W + x0; for (let x = 0; x < w; x++) if (r.m[row + x]) d[(y * w + x) * 4 + 3] = 255; }
  tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.globalCompositeOperation = 'source-over';
  tctx.clearRect(0, 0, W, H); tctx.putImageData(img, x0, y0);
}

let anim: { raf: number } | null = null;

/** Jump an in-flight ripple to its end. */
export function finishAnim(): void {
  if (!anim) return;
  cancelAnimationFrame(anim.raf); pctx.drawImage(tmp, 0, 0); anim = null; queueSave();
}

/** Fill the shape under (x, y) with a ripple that spreads from the finger. */
export function doFill(px: number, py: number): void {
  const x = Math.max(0, Math.min(W - 1, Math.round(px))), y = Math.max(0, Math.min(H - 1, Math.round(py)));
  const seed = findSeed(x, y); if (!seed) return;
  finishAnim();
  const r = region(seed[0], seed[1]); if (r.count < 12) return;
  pushUndo();
  maskToTmp(r);
  tctx.globalCompositeOperation = 'source-in';
  tctx.fillStyle = styleFor(state.color, r.bb);
  tctx.fillRect(r.bb.x0, r.bb.y0, r.bb.x1 - r.bb.x0 + 1, r.bb.y1 - r.bb.y0 + 1);
  tctx.globalCompositeOperation = 'source-over';
  const { x0, y0, x1, y1 } = r.bb;
  const far = Math.max(Math.hypot(x - x0, y - y0), Math.hypot(x - x1, y - y0), Math.hypot(x - x0, y - y1), Math.hypot(x - x1, y - y1)) + 4;
  const dur = reduceMotion ? 0 : Math.min(520, 220 + far * 0.5), t0 = performance.now();
  burst(x, y, r.count > 40000 ? 26 : 16, true);
  tone(state.colorIdx, 0.2);
  if (!dur) { pctx.drawImage(tmp, 0, 0); queueSave(); return; }
  const a = { raf: 0 }; anim = a;
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    pctx.save(); pctx.beginPath(); pctx.arc(x, y, Math.max(1, far * e), 0, Math.PI * 2); pctx.clip(); pctx.drawImage(tmp, 0, 0); pctx.restore();
    if (k < 1) a.raf = requestAnimationFrame(step); else { anim = null; queueSave(); }
  };
  a.raf = requestAnimationFrame(step);
}
