import { INK } from '../config';

/** A tiny pen-and-knife kit for line art. S() knocks out what is behind a shape before inking it. */
export function kit(ctx: CanvasRenderingContext2D) {
  const stroke = (p: Path2D, w?: number) => { ctx.lineWidth = w || 6; ctx.stroke(p); };
  const knock = (p: Path2D) => { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fill(p); ctx.restore(); };
  return {
    S(p: Path2D, w?: number) { knock(p); stroke(p, w); },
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
  };
}
export type Ink = ReturnType<typeof kit>;
