import { INK } from '../config';
import { kit } from '../art/kit';
import { kolobok } from '../art/props';

/** A picture taken from the page (or drawn), with its natural size in pixels. */
export interface Snap { c: HTMLCanvasElement; w: number; h: number; /** where it sat on the page, in paper pixels */ ox?: number; oy?: number }

export const FONT = "700 22px Gluten, 'Comic Sans MS', cursive";

export function rrect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

export function label(c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col = '#f7f0e3', align: CanvasTextAlign = 'center'): void {
  c.font = `700 ${size}px Gluten, 'Comic Sans MS', cursive`; c.textAlign = align; c.textBaseline = 'middle';
  c.lineWidth = size / 5; c.strokeStyle = 'rgba(19,34,28,.7)'; c.lineJoin = 'round'; c.strokeText(s, x, y);
  c.fillStyle = col; c.fillText(s, x, y);
}

/** Draw a snapshot with its centre at (cx, cy), width w (height follows), optional tilt and squash. */
export function drawSnap(c: CanvasRenderingContext2D, s: Snap, cx: number, cy: number, w: number, rot = 0, sx = 1, sy = 1, alpha = 1): void {
  const h = (w * s.h) / s.w;
  c.save(); c.globalAlpha *= alpha; c.translate(cx, cy); c.rotate(rot); c.scale(sx, sy);
  c.drawImage(s.c, -w / 2, -h / 2, w, h); c.restore();
}

export function heart(c: CanvasRenderingContext2D, x: number, y: number, s: number, fill = '#e2573c'): void {
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath();
  c.moveTo(0, 12); c.bezierCurveTo(-26, -6, -14, -26, 0, -12); c.bezierCurveTo(14, -26, 26, -6, 0, 12); c.closePath();
  c.fillStyle = fill; c.fill(); c.lineWidth = 2.5 / s; c.strokeStyle = INK; c.stroke(); c.restore();
}

export function daisy(c: CanvasRenderingContext2D, x: number, y: number, r: number, rot = 0): void {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    c.save(); c.rotate((i / 8) * Math.PI * 2); c.beginPath(); c.ellipse(0, -r * 0.62, r * 0.28, r * 0.42, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore();
  }
  c.beginPath(); c.arc(0, 0, r * 0.3, 0, Math.PI * 2); c.fillStyle = '#f2b947'; c.fill(); c.stroke(); c.restore();
}

export function lolly(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  c.save(); c.translate(x, y);
  c.strokeStyle = '#e8dcc8'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, r * 0.8); c.lineTo(0, r * 2); c.stroke();
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = '#f28b82'; c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = r * 0.28; c.beginPath();
  for (let a = 0; a < 11; a += 0.2) { const rr = (a / 11) * r * 0.85; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  c.stroke(); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.restore();
}

export function cup(c: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 3 / s; c.strokeStyle = INK;
  c.beginPath(); c.arc(30, -2, 14, -Math.PI / 2, Math.PI / 2); c.stroke();
  c.beginPath(); c.moveTo(-34, -18); c.lineTo(34, -18); c.quadraticCurveTo(30, 34, 0, 34); c.quadraticCurveTo(-30, 34, -34, -18); c.closePath();
  c.fillStyle = '#fff'; c.fill(); c.stroke();
  c.beginPath(); c.ellipse(0, -18, 34, 8, 0, 0, Math.PI * 2); c.fillStyle = '#c8702a'; c.fill(); c.stroke();
  c.fillStyle = '#f28b82'; heart(c, 0, 8, 0.45, '#f28b82'); c.restore();
}

export function biscuit(c: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.arc(0, 0, 36, 0, Math.PI * 2);
  c.fillStyle = '#e39b3b'; c.fill(); c.lineWidth = 3 / s; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#8a4b22';
  for (const [dx, dy] of [[-14, -12], [12, -16], [-4, 6], [18, 10], [-20, 14]] as const) { c.beginPath(); c.arc(dx, dy, 4.5, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

export function teapot(c: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 3 / s; c.strokeStyle = INK; c.fillStyle = '#6fb7e0';
  c.beginPath(); c.arc(-34, 0, 14, Math.PI / 2, -Math.PI / 2); c.stroke();
  c.beginPath(); c.moveTo(30, 6); c.quadraticCurveTo(54, -4, 52, -26); c.lineTo(44, -26); c.quadraticCurveTo(44, -8, 28, -6); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(0, 4, 34, 30, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(0, -24, 16, 6, 0, 0, Math.PI * 2); c.fillStyle = '#bfe3f2'; c.fill(); c.stroke();
  c.beginPath(); c.arc(0, -33, 5, 0, Math.PI * 2); c.fillStyle = '#f2b947'; c.fill(); c.stroke();
  heart(c, 0, 6, 0.6, '#f7c6d0'); c.restore();
}

export function bee(c: CanvasRenderingContext2D, x: number, y: number, s: number, flap: number): void {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 2.5 / s; c.strokeStyle = INK;
  c.fillStyle = 'rgba(255,255,255,.85)';
  for (const d of [-1, 1]) { c.save(); c.translate(0, -10); c.rotate(d * (0.5 + 0.35 * Math.sin(flap))); c.beginPath(); c.ellipse(d * 12, -8, 9, 15, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore(); }
  c.beginPath(); c.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2); c.fillStyle = '#ffd86b'; c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = INK; c.fillRect(-8, -20, 7, 40); c.fillRect(6, -20, 7, 40); c.restore();
  c.beginPath(); c.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-14, -4, 4, 0, Math.PI * 2); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(-15, -4, 2, 0, Math.PI * 2); c.fill();
  c.restore();
}

export function honey(c: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath();
  c.moveTo(0, -20); c.bezierCurveTo(16, 0, 16, 14, 0, 16); c.bezierCurveTo(-16, 14, -16, 0, 0, -20); c.closePath();
  c.fillStyle = '#f2a81f'; c.fill(); c.lineWidth = 2.5 / s; c.strokeStyle = INK; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-5, 2, 3, 6, 0.3, 0, Math.PI * 2); c.fill(); c.restore();
}

/** Plain orange Kolobok for games where the page has no usable one. colour tints the body. */
export function fallbackKolobok(colour?: string): Snap {
  const c = document.createElement('canvas'); c.width = 300; c.height = 300;
  const x = c.getContext('2d');
  if (!x) throw new Error('Canvas 2D not available');
  if (colour) { x.fillStyle = colour; x.beginPath(); x.arc(150, 150, 128, 0, Math.PI * 2); x.fill(); }
  else {
    const gr = x.createRadialGradient(120, 110, 20, 150, 150, 140);
    gr.addColorStop(0, '#ffd97a'); gr.addColorStop(0.7, '#e39b3b'); gr.addColorStop(1, '#b96a25');
    x.fillStyle = gr; x.beginPath(); x.arc(150, 150, 128, 0, Math.PI * 2); x.fill();
  }
  x.fillStyle = '#f28b82'; x.globalAlpha = 0.6; x.beginPath(); x.arc(76, 178, 18, 0, Math.PI * 2); x.arc(224, 178, 18, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
  x.save(); x.translate(150, 150); x.scale(128 / 195, 128 / 195); x.translate(-400, -530);
  x.strokeStyle = INK; x.lineJoin = 'round'; x.lineCap = 'round';
  const g = kit(x);
  g.S = (p, w) => { x.lineWidth = (w || 6) * 1.3; x.stroke(p); };
  g.L = (p, w) => { x.lineWidth = (w || 6) * 1.3; x.stroke(p); };
  x.fillStyle = '#fff'; x.beginPath(); x.ellipse(336, 507, 31, 39, 0, 0, Math.PI * 2); x.ellipse(464, 507, 31, 39, 0, 0, Math.PI * 2); x.fill();
  kolobok(g, 400, 530, 195, 'happy');
  x.restore();
  return { c, w: 300, h: 300 };
}
