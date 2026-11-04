import { W, H, state } from '../config';
import { store } from '../storage';
import { sprites, surfaces, type Surface } from './layers';

/** Share of the page's fillable area that has to be coloured for the page to count as finished. */
export const THRESHOLD = 0.75;
const MIN_AREA = 600;
const DONE_KEY = 'kolobok-done';

/** A fillable shape on one surface, with a few sample points (paper pixels) to test for colour. */
interface Reg { sf: Surface; ox: number; oy: number; area: number; pts: number[] }

let regs: Reg[] = [];
let total = 0;
let ready = false;
let gen = 0;
let timer = 0;
let share = 0;
let seen: Uint8Array | null = null, stack: Int32Array | null = null, comp: Int32Array | null = null;

type ProgressFn = (page: number, share: number, silent: boolean) => void;
const progressFns: ProgressFn[] = [];
const loadFns: ((page: number) => void)[] = [];
/** Called after every progress check. silent = not caused by the child colouring (page load, restore). */
export const onProgress = (fn: ProgressFn): void => { progressFns.push(fn); };
/** Called whenever a page is (re)loaded. */
export const onPageLoaded = (fn: (page: number) => void): void => { loadFns.push(fn); };

export function doneList(): number[] {
  try {
    const v: unknown = JSON.parse(store.get(DONE_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((n): n is number => typeof n === 'number') : [];
  } catch { return []; }
}
export const isDone = (n: number): boolean => doneList().includes(n);
export function markDone(n: number): void {
  const l = doneList(); if (!l.includes(n)) { l.push(n); store.set(DONE_KEY, JSON.stringify(l)); }
}
export const currentShare = (): number => share;

const idle = (fn: () => void): void => {
  const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (ric) ric(fn, { timeout: 1500 }); else window.setTimeout(fn, 40);
};

/** Connected non-wall areas of one surface (inside the box), each with a handful of sample points. */
function scan(sf: Surface, blocked: Uint8Array | null, x0: number, y0: number, x1: number, y1: number, skipEdge: boolean): Reg[] {
  seen ??= new Uint8Array(W * H); stack ??= new Int32Array(W * H); comp ??= new Int32Array(W * H);
  seen.fill(0);
  const wall = sf.wall, out: Reg[] = [];
  const ox = sf.sprite?.ox ?? 0, oy = sf.sprite?.oy ?? 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const s = y * W + x;
    if (seen[s] || wall[s] || (blocked && blocked[s])) continue;
    let sp = 0, n = 0, edge = false;
    stack[sp++] = s; seen[s] = 1;
    while (sp) {
      const j = stack[--sp]; comp[n++] = j;
      const cx = j % W, cy = (j - cx) / W;
      if (cx === 0 || cy === 0 || cx === W - 1 || cy === H - 1) edge = true;
      if (cx > x0) { const k = j - 1; if (!seen[k] && !wall[k] && !(blocked && blocked[k])) { seen[k] = 1; stack[sp++] = k; } }
      if (cx < x1) { const k = j + 1; if (!seen[k] && !wall[k] && !(blocked && blocked[k])) { seen[k] = 1; stack[sp++] = k; } }
      if (cy > y0) { const k = j - W; if (!seen[k] && !wall[k] && !(blocked && blocked[k])) { seen[k] = 1; stack[sp++] = k; } }
      if (cy < y1) { const k = j + W; if (!seen[k] && !wall[k] && !(blocked && blocked[k])) { seen[k] = 1; stack[sp++] = k; } }
    }
    if (n < MIN_AREA || (skipEdge && edge)) continue;
    const S = n >= 3000 ? 5 : 3, pts: number[] = [];
    for (let q = 0; q < S; q++) { const j = comp[Math.round((q + 0.5) * n / S - 0.5)]; pts.push(j % W, (j / W) | 0); }
    out.push({ sf, ox, oy, area: n, pts });
  }
  return out;
}

/** Find every fillable region of the current page, one surface per idle slice. */
function buildRegions(g: number): void {
  const sfs = surfaces.slice();
  let blocked: Uint8Array | null = null;
  const list: Reg[] = [];
  const step = (i: number): void => {
    if (g !== gen) return;
    if (i >= sfs.length) { regs = list; total = list.reduce((a, r) => a + r.area, 0); ready = true; evaluate(true); return; }
    const sf = sfs[i];
    if (!sf.sprite) {
      // The page itself: whatever a sprite covers is not reachable, and the outer margin is not part of the picture.
      blocked = new Uint8Array(W * H);
      for (const s of sprites) for (let y = s.oy; y < s.oy + s.bh; y++) for (let x = s.ox; x < s.ox + s.bw; x++) if (s.inside[y * W + x]) blocked[y * W + x] = 1;
      list.push(...scan(sf, blocked, 0, 0, W - 1, H - 1, true));
    } else {
      const p = sf.sprite;
      list.push(...scan(sf, null, p.ox, p.oy, p.ox + p.bw - 1, p.oy + p.bh - 1, false));
    }
    idle(() => step(i + 1));
  };
  step(0);
}

function painted(r: Reg, x: number, y: number): boolean {
  const d = r.sf.pctx.getImageData(x - r.ox, y - r.oy, 1, 1).data;
  return d[3] > 0 && (d[0] < 246 || d[1] < 246 || d[2] < 246);
}

/** Recompute the coloured share of the current page and tell the listeners. */
function evaluate(silent: boolean): void {
  if (!ready) return;
  let got = 0;
  for (const r of regs) {
    const n = r.pts.length / 2; let k = 0;
    for (let i = 0; i < r.pts.length; i += 2) if (painted(r, r.pts[i], r.pts[i + 1])) k++;
    got += r.area * k / n;
  }
  share = total ? got / total : 0;
  for (const f of progressFns) f(state.cur, share, silent);
}

/** Call after a fill, stroke, undo or clear. Debounced; ignored if the page changes meanwhile. */
export function checkProgress(): void {
  const g = gen; window.clearTimeout(timer);
  timer = window.setTimeout(() => { if (g === gen) evaluate(false); }, 180);
}
/** Recount without celebrating (a saved picture finished loading). */
export function refreshProgress(): void { window.clearTimeout(timer); evaluate(true); }

/** A page was (re)loaded: forget the old regions and find the new ones once things have settled. */
export function pageLoaded(n: number): void {
  gen++; ready = false; regs = []; total = 0; share = 0; window.clearTimeout(timer);
  for (const f of loadFns) f(n);
  const g = gen;
  window.setTimeout(() => { if (g === gen) idle(() => buildRegions(g)); }, 250);
}
