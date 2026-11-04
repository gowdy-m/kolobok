import { INK, SC } from '../config';

/** Where an eye is, in paper pixels, so the live eye layer can animate a pupil there. */
export interface EyeSpec {
  cx: number; cy: number; rx: number; ry: number;
  bdx: number; bdy: number; pr: number;
  smug: boolean; dot: boolean; group: number; ox: number; oy: number;
}

/** What a page needs from the engine to draw a movable sprite on its own layer. */
export interface SpriteTarget { ctx: CanvasRenderingContext2D; mask: CanvasRenderingContext2D; eyes: EyeSpec[] }
export interface Hooks {
  open(id: string, pivot: [number, number]): SpriteTarget;
  close(id: string): void;
}

let groupSeq = 0;

/**
 * A tiny pen-and-knife kit for line art. S() knocks out what is behind a shape before inking it.
 * Inside sprite() everything goes to that sprite's own ink + silhouette mask instead of the page.
 */
export function kit(base: CanvasRenderingContext2D, hooks?: Hooks) {
  let ctx = base;
  let mask: CanvasRenderingContext2D | null = null;
  let eyeSink: EyeSpec[] | null = null;

  const stroke = (p: Path2D, w?: number) => { ctx.lineWidth = w || 6; ctx.stroke(p); };
  const knock = (p: Path2D, w: number) => {
    ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fill(p); ctx.restore();
    if (mask) { mask.fill(p); mask.lineWidth = w; mask.stroke(p); }
  };
  return {
    S(p: Path2D, w?: number) { knock(p, w || 6); stroke(p, w); },
    L(p: Path2D, w?: number) { stroke(p, w); },
    C(x: number, y: number, r: number) { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); p.closePath(); return p; },
    E(x: number, y: number, rx: number, ry: number, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); p.closePath(); return p; },
    P(d: string) { return new Path2D(d); },
    R(x: number, y: number, w: number, h: number, r = 0) {
      r = Math.min(r, w / 2, h / 2); const p = new Path2D();
      p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); p.closePath(); return p;
    },
    dot(x: number, y: number, r: number) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); },
    dotE(x: number, y: number, rx: number, ry: number) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); },
    shine(x: number, y: number, r: number) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); },
    text(s: string, x: number, y: number, size: number) {
      ctx.fillStyle = INK; ctx.font = `bold ${size}px Georgia, 'Times New Roman', serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
    },

    /** Draw something on its own movable layer. pivot is where it squashes, tilts and turns from (art units). */
    sprite(id: string, pivot: [number, number], draw: () => void) {
      if (!hooks) { draw(); return; }
      const t = hooks.open(id, pivot);
      const prev = { ctx, mask, eyeSink };
      ctx = t.ctx; mask = t.mask; eyeSink = t.eyes;
      try { draw(); } finally { ctx = prev.ctx; mask = prev.mask; eyeSink = prev.eyeSink; }
      hooks.close(id);
    },
    /** A fresh id so a character's two eyes blink together. */
    group() { return ++groupSeq; },
    /** Hand a live eye to the engine. Returns false (draw it yourself) when nothing is animating. */
    reg(spec: Omit<EyeSpec, 'group' | 'ox' | 'oy'>, group: number): boolean {
      if (!eyeSink) return false;
      eyeSink.push({ ...spec, group, ox: 0, oy: 0 }); return true;
    },
    /** A simple round pupil with a glint. Alive (follows the finger, blinks) when inside a sprite. */
    eye(x: number, y: number, r: number, group: number) {
      if (eyeSink) { eyeSink.push({ cx: x * SC, cy: y * SC, rx: r * SC, ry: r * SC, bdx: 0, bdy: 0, pr: r * SC, smug: false, dot: true, group, ox: 0, oy: 0 }); return; }
      this.dot(x, y, r); this.shine(x - r * 0.35, y - r * 0.4, r * 0.35);
    },
  };
}
export type Ink = ReturnType<typeof kit>;
