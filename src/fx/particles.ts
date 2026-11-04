import { W, H, state } from '../config';
import { fctx } from '../canvas';

interface Spark { x: number; y: number; vx: number; vy: number; life: number; decay: number; size: number; c: string; spin: number; star: boolean }
interface Ring { ring: true; x: number; y: number; life: number; decay: number; size: number; c: string }
type Particle = Spark | Ring;

const parts: Particle[] = [];
let running = false;

/** A colour for sparkles that matches the current swatch (rainbow and glitter get their own mix). */
export function fxColor(): string {
  if (state.color === 'rainbow') return `hsl(${Math.random() * 360} 90% 65%)`;
  if (state.color === 'glitter') return Math.random() < 0.5 ? '#fff6c9' : '#f2c14e';
  return state.color;
}

export function burst(x: number, y: number, n: number, big: boolean): void {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = (big ? 3 : 1.4) + Math.random() * (big ? 7 : 3);
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (big ? 1.5 : 0.6), life: 1, decay: 0.014 + Math.random() * 0.02,
      size: (big ? 9 : 5) + Math.random() * (big ? 12 : 6), c: Math.random() < 0.3 ? '#fff' : fxColor(), spin: Math.random() * 6, star: Math.random() < 0.7 });
  }
  if (big) parts.push({ ring: true, x, y, life: 1, decay: 0.035, size: 10, c: fxColor() });
  run();
}

/** A single glint left behind the brush. */
export function trail(x: number, y: number, spread: number): void {
  parts.push({ x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 2,
    life: 1, decay: 0.03 + Math.random() * 0.03, size: 5 + Math.random() * 7, c: Math.random() < 0.35 ? '#fff' : fxColor(), spin: Math.random() * 6, star: true });
  run();
}

function run(): void { if (running) return; running = true; requestAnimationFrame(step); }

function sparkle(x: number, y: number, s: number, rot: number): void {
  fctx.save(); fctx.translate(x, y); fctx.rotate(rot); fctx.beginPath();
  for (let i = 0; i < 4; i++) { fctx.rotate(Math.PI / 2); fctx.quadraticCurveTo(s * 0.12, s * 0.12, 0, s); fctx.quadraticCurveTo(-s * 0.12, s * 0.12, 0, 0); }
  fctx.fill(); fctx.restore();
}

function step(): void {
  fctx.clearRect(0, 0, W, H);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= p.decay;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    fctx.globalAlpha = Math.min(1, p.life * 1.4);
    if ('ring' in p) {
      p.size += 9; fctx.strokeStyle = p.c; fctx.lineWidth = 6 * p.life;
      fctx.beginPath(); fctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); fctx.stroke(); continue;
    }
    p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.98; p.spin += 0.08;
    fctx.fillStyle = p.c; fctx.shadowColor = p.c; fctx.shadowBlur = 8;
    if (p.star) sparkle(p.x, p.y, p.size * p.life + 2, p.spin);
    else { fctx.beginPath(); fctx.arc(p.x, p.y, p.size * 0.35 * p.life + 1, 0, Math.PI * 2); fctx.fill(); }
    fctx.shadowBlur = 0;
  }
  fctx.globalAlpha = 1;
  if (parts.length) requestAnimationFrame(step); else { running = false; fctx.clearRect(0, 0, W, H); }
}
