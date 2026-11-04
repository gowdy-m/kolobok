import { BRUSH_SIZES, state } from '../config';
import { seg, sctx, tmp } from '../canvas';
import { pick, toLocal, type Sprite, type Surface } from './layers';
import { findSeed, region, maskToTmp, finishAnim, glitter } from './fill';
import { pushUndo, popUndo, queueSave } from './history';
import { trail } from '../fx/particles';
import { tone } from '../audio';

interface Stroke { x: number; y: number; dist: number; clip: boolean; hue: number; sf: Surface; sprite: Sprite | null }
let stroke: Stroke | null = null;

/** Start a brush stroke. With "stay in lines", the stroke is clipped to the shape it started in. */
export function beginStroke(px: number, py: number): void {
  finishAnim();
  const hit = pick(px, py), sf = hit.surface;
  pushUndo(sf);
  stroke = { x: hit.x, y: hit.y, dist: 0, clip: false, hue: Math.random() * 360, sf, sprite: hit.sprite };
  if (hit.sprite) hit.sprite.hold = true;
  if (state.inside) {
    const s = findSeed(Math.round(hit.x), Math.round(hit.y), sf.wall);
    if (s) { const r = region(s[0], s[1], sf.wall); if (r.count > 12) { maskToTmp(r); stroke.clip = true; } }
  }
  strokeTo(px + 0.01, py + 0.01);
}

/** Continue the stroke to a paper point (it is converted into the sprite's own space if it began on one). */
export function strokeTo(px: number, py: number): void {
  if (!stroke) return;
  const [x, y] = stroke.sprite ? toLocal(stroke.sprite, px, py) : [px, py];
  const w = BRUSH_SIZES[state.sizeI], lx = stroke.x, ly = stroke.y;
  const d = Math.hypot(x - lx, y - ly); stroke.dist += d;
  const style = state.color === 'rainbow' ? `hsl(${(stroke.hue + stroke.dist * 0.35) % 360} 90% 62%)` : state.color === 'glitter' ? glitter : state.color;
  const out = stroke.sf.pctx;
  const target = stroke.clip ? sctx : out;
  const bx = Math.floor(Math.min(lx, x) - w), by = Math.floor(Math.min(ly, y) - w);
  const bw = Math.ceil(Math.abs(x - lx) + w * 2), bh = Math.ceil(Math.abs(y - ly) + w * 2);
  if (stroke.clip) sctx.clearRect(bx, by, bw, bh);
  target.save(); target.lineCap = 'round'; target.lineJoin = 'round'; target.lineWidth = w; target.strokeStyle = style;
  target.beginPath(); target.moveTo(lx, ly); target.lineTo(x, y); target.stroke(); target.restore();
  if (stroke.clip) {
    sctx.save(); sctx.globalCompositeOperation = 'destination-in'; sctx.drawImage(tmp, bx, by, bw, bh, bx, by, bw, bh); sctx.restore();
    out.drawImage(seg, bx, by, bw, bh, bx, by, bw, bh);
  }
  stroke.x = x; stroke.y = y;
  if (Math.random() < Math.min(0.9, d / 18)) trail(px, py, w);
  if (Math.floor(stroke.dist / 140) !== Math.floor((stroke.dist - d) / 140)) tone(state.colorIdx + Math.floor(stroke.dist / 140), 0.05);
}

export function endStroke(): void { if (!stroke) return; if (stroke.sprite) stroke.sprite.hold = false; stroke = null; queueSave(); }
/** A second finger arrived: take the stroke back so pinch doesn't leave a smudge. */
export function cancelStroke(): void { if (!stroke) return; if (stroke.sprite) stroke.sprite.hold = false; stroke = null; popUndo(); }
export const isStroking = () => stroke !== null;
