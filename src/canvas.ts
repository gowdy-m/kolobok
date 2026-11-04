import { $, W, H } from './config';

function sized(c: HTMLCanvasElement): HTMLCanvasElement { c.width = W; c.height = H; return c; }
function ctx2d(c: HTMLCanvasElement, read = false): CanvasRenderingContext2D {
  const x = c.getContext('2d', read ? { willReadFrequently: true } : undefined);
  if (!x) throw new Error('Canvas 2D not available');
  return x;
}

/** Stacked layers: paint (colours) < lines (ink) < eyes (live pupils) < fx (sparkles). */
export const paint = sized($<HTMLCanvasElement>('#paint'));
export const lines = sized($<HTMLCanvasElement>('#lines'));
export const eyesC = sized($<HTMLCanvasElement>('#eyes'));
export const fxc = sized($<HTMLCanvasElement>('#fx'));
export const pctx = ctx2d(paint, true);
export const lctx = ctx2d(lines, true);
export const ectx = ctx2d(eyesC);
export const fctx = ctx2d(fxc);

/** Scratch layers: tmp holds region masks / fills, seg holds brush segments. */
export const tmp = sized(document.createElement('canvas'));
export const tctx = ctx2d(tmp);
export const seg = sized(document.createElement('canvas'));
export const sctx = ctx2d(seg);

/** Client (screen) coordinates to paper pixels. Works while zoomed. */
export function toCanvas(cx: number, cy: number): [number, number] {
  const r = paint.getBoundingClientRect();
  return [((cx - r.left) / r.width) * W, ((cy - r.top) / r.height) * H];
}
