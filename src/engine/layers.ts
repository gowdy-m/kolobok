import { W, H, SC, INK } from '../config';
import { lctx, lines, paint, pctx, stageEl, fxc } from '../canvas';
import { kit, type EyeSpec, type SpriteTarget } from '../art/kit';
import { pages } from '../art/pages';
import { REST, type Pose } from '../art/cast';

/** Anything you can colour: the page itself, or one sprite. Coordinates are always paper pixels. */
export interface Surface {
  id: string;
  paint: HTMLCanvasElement;
  /** Already translated so drawing at paper coordinates lands in the right place. */
  pctx: CanvasRenderingContext2D;
  /** 1 where ink (or empty space outside a sprite's body) stops flood fill. */
  wall: Uint8Array;
  sprite: Sprite | null;
}

/** A character or prop on its own layer: moves, squashes and tilts on its own, and can be coloured. */
export interface Sprite {
  id: string;
  surface: Surface;
  el: HTMLDivElement;
  ink: HTMLCanvasElement;
  eyesC: HTMLCanvasElement;
  ectx: CanvasRenderingContext2D;
  /** Bounding box in paper pixels. The three canvases are only this big. */
  ox: number; oy: number; bw: number; bh: number;
  pivot: { x: number; y: number };
  /** 1 where the body is: what a finger can hit. */
  inside: Uint8Array;
  /** White body shape, used to reset the colour. */
  sil: HTMLCanvasElement;
  eyes: EyeSpec[];
  pose: Pose;
  seed: number;
  /** Frozen in place while a brush stroke is on it. */
  hold: boolean;
  reacts: { t0: number; dur: number; fn: (k: number) => Partial<Pose> }[];
  bubble: HTMLElement | null;
  said: number;
}

export const bg: Surface = { id: 'bg', paint, pctx, wall: new Uint8Array(W * H), sprite: null };
export let sprites: Sprite[] = [];
export let surfaces: Surface[] = [bg];

function scratch(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) throw new Error('Canvas 2D not available');
  return [c, x];
}
const [sInk, sInkCtx] = scratch();
const [sMask, sMaskCtx] = scratch();

const hash = (s: string): number => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 997; return (h % 100) / 100; };

function styleInk(c: CanvasRenderingContext2D): void { c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; }

/** Build the page's ink, its walls, and a sprite for everything drawn with g.sprite(). */
export function renderPage(n: number): void {
  for (const s of sprites) s.el.remove();
  sprites = []; surfaces = [bg];

  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.clearRect(0, 0, W, H);
  lctx.setTransform(SC, 0, 0, SC, 0, 0);
  styleInk(lctx);

  let pending: { eyes: EyeSpec[] } | null = null;
  const g = kit(lctx, {
    open(_id: string, _pivot: [number, number]): SpriteTarget {
      for (const c of [sInkCtx, sMaskCtx]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(SC, 0, 0, SC, 0, 0); }
      styleInk(sInkCtx);
      sMaskCtx.fillStyle = '#fff'; sMaskCtx.strokeStyle = '#fff'; sMaskCtx.lineJoin = 'round'; sMaskCtx.lineCap = 'round';
      pending = { eyes: [] };
      return { ctx: sInkCtx, mask: sMaskCtx, eyes: pending.eyes };
    },
    close(id: string) { if (pending) makeSprite(id, pivotOf.get(id) ?? [W / 2, H / 2], pending.eyes); pending = null; },
  });
  // The kit only tells close() the id, so remember each pivot as the page declares it.
  const pivotOf = new Map<string, [number, number]>();
  const spriteFn = g.sprite.bind(g);
  g.sprite = (id, pivot, draw) => { pivotOf.set(id, [pivot[0] * SC, pivot[1] * SC]); spriteFn(id, pivot, draw); };

  pages[n].draw(g);
  g.L(g.R(16, 16, 768, 968, 26), 7);

  lctx.setTransform(1, 0, 0, 1, 0, 0);
  const d = lctx.getImageData(0, 0, W, H).data;
  const wall = new Uint8Array(W * H);
  for (let i = 0, len = W * H; i < len; i++) wall[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  bg.wall = wall;
}

function makeSprite(id: string, pivot: [number, number], eyes: EyeSpec[]): void {
  sInkCtx.setTransform(1, 0, 0, 1, 0, 0); sMaskCtx.setTransform(1, 0, 0, 1, 0, 0);
  const ink = sInkCtx.getImageData(0, 0, W, H).data, mk = sMaskCtx.getImageData(0, 0, W, H).data;
  const inside = new Uint8Array(W * H), wall = new Uint8Array(W * H);
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, a = ink[i * 4 + 3], m = mk[i * 4 + 3];
    if (m > 20) inside[i] = 1;
    wall[i] = a > 110 || !inside[i] ? 1 : 0;
    if (a > 0 || m > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return;
  const pad = 6;
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;

  const mk2 = (): [HTMLCanvasElement, CanvasRenderingContext2D] => {
    const c = document.createElement('canvas'); c.width = bw; c.height = bh;
    const x = c.getContext('2d', { willReadFrequently: true });
    if (!x) throw new Error('Canvas 2D not available');
    return [c, x];
  };
  const [paintC, pc] = mk2(), [inkC, ic] = mk2(), [eyesC, ec] = mk2(), [sil, sc] = mk2();
  ic.drawImage(sInk, x0, y0, bw, bh, 0, 0, bw, bh);
  sc.drawImage(sMask, x0, y0, bw, bh, 0, 0, bw, bh);
  pc.drawImage(sil, 0, 0);
  pc.translate(-x0, -y0); ec.translate(-x0, -y0);

  const el = document.createElement('div'); el.className = 'sprite'; el.dataset.id = id;
  Object.assign(el.style, {
    left: `${(x0 / W) * 100}%`, top: `${(y0 / H) * 100}%`, width: `${(bw / W) * 100}%`, height: `${(bh / H) * 100}%`,
    transformOrigin: `${((pivot[0] - x0) / bw) * 100}% ${((pivot[1] - y0) / bh) * 100}%`,
  });
  el.append(paintC, inkC, eyesC);
  stageEl.insertBefore(el, fxc);

  const surface: Surface = { id, paint: paintC, pctx: pc, wall, sprite: null };
  const sp: Sprite = {
    id, surface, el, ink: inkC, eyesC, ectx: ec, ox: x0, oy: y0, bw, bh, pivot: { x: pivot[0], y: pivot[1] },
    inside, sil, eyes, pose: { ...REST }, seed: hash(id), hold: false, reacts: [], bubble: null, said: 0,
  };
  surface.sprite = sp;
  sprites.push(sp); surfaces.push(surface);
}

/** Put a sprite's current pose on screen. */
export function applyPose(s: Sprite): void {
  const k = stageEl.offsetWidth / W, p = s.pose;
  s.el.style.transform = `translate(${p.dx * k}px,${p.dy * k}px) rotate(${p.rot}rad) scale(${p.sx},${p.sy})`;
  s.el.style.opacity = p.a < 0.995 ? String(Math.max(0, p.a)) : '';
}

/** A paper point to where it is inside a sprite right now (undoing its pose). */
export function toLocal(s: Sprite, px: number, py: number): [number, number] {
  const p = s.pose;
  let vx = px - s.pivot.x - p.dx, vy = py - s.pivot.y - p.dy;
  const c = Math.cos(-p.rot), sn = Math.sin(-p.rot);
  [vx, vy] = [vx * c - vy * sn, vx * sn + vy * c];
  return [s.pivot.x + vx / (p.sx || 1), s.pivot.y + vy / (p.sy || 1)];
}
/** And back out again. */
export function toPaper(s: Sprite, lx: number, ly: number): [number, number] {
  const p = s.pose;
  let vx = (lx - s.pivot.x) * p.sx, vy = (ly - s.pivot.y) * p.sy;
  const c = Math.cos(p.rot), sn = Math.sin(p.rot);
  [vx, vy] = [vx * c - vy * sn, vx * sn + vy * c];
  return [s.pivot.x + p.dx + vx, s.pivot.y + p.dy + vy];
}

export interface Hit { surface: Surface; sprite: Sprite | null; x: number; y: number }

/** What is under the finger: the top-most sprite whose body is there, otherwise the page. */
export function pick(px: number, py: number): Hit {
  for (let i = sprites.length - 1; i >= 0; i--) {
    const s = sprites[i];
    if (s.bw * s.bh === 0) continue;
    const [lx, ly] = toLocal(s, px, py), x = Math.round(lx), y = Math.round(ly);
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    if (s.inside[y * W + x]) return { surface: s.surface, sprite: s, x: lx, y: ly };
  }
  return { surface: bg, sprite: null, x: px, y: py };
}

/** Draw the whole page (colour, ink, characters) into ctx. With usePose, sprites are where they are right now. */
export function composePage(c: CanvasRenderingContext2D, scale: number, usePose: boolean): void {
  c.drawImage(paint, 0, 0, W * scale, H * scale);
  c.drawImage(lines, 0, 0, W * scale, H * scale);
  for (const s of sprites) {
    c.save(); c.scale(scale, scale);
    if (usePose) {
      const p = s.pose;
      c.translate(s.pivot.x + p.dx, s.pivot.y + p.dy); c.rotate(p.rot); c.scale(p.sx, p.sy); c.translate(-s.pivot.x, -s.pivot.y);
      c.globalAlpha = Math.max(0, Math.min(1, p.a));
    }
    c.drawImage(s.surface.paint, s.ox, s.oy); c.drawImage(s.ink, s.ox, s.oy); c.drawImage(s.eyesC, s.ox, s.oy);
    c.restore();
  }
}

/** Back to a blank, uncoloured surface. */
export function resetSurface(s: Surface): void {
  const c = s.pctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (s.sprite) { c.clearRect(0, 0, s.paint.width, s.paint.height); c.drawImage(s.sprite.sil, 0, 0); }
  else { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); }
  c.restore();
}
