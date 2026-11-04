import { reduceMotion } from '../config';
import { stageEl } from '../canvas';
import { castFor, reactions, REST, type Pose, type PosePart } from '../art/cast';
import { applyPose, sprites, type Sprite } from '../engine/layers';
import { burst } from './particles';
import { say } from './speech';
import { talk, tone } from '../audio';

const par = { x: 0, y: 0, tx: 0, ty: 0, lastInput: -1e9 };

/** Slide the near and far layers a little as the finger moves, so the page has depth. */
export function nudgeParallax(clientX: number, clientY: number): void {
  const r = stageEl.getBoundingClientRect();
  par.tx = Math.max(-1, Math.min(1, ((clientX - r.left) / r.width - 0.5) * 2));
  par.ty = Math.max(-1, Math.min(1, ((clientY - r.top) / r.height - 0.5) * 2));
  par.lastInput = performance.now();
}

/** Start a one-shot reaction (hop, wiggle, spin...) on a sprite. */
export function react(s: Sprite, name: string): void {
  const r = reactions[name]; if (!r) return;
  if (s.reacts.length > 2) s.reacts.shift();
  s.reacts.push({ t0: performance.now(), dur: r.dur * 1000, fn: r.fn });
}

/** A character was touched: do a reaction, make its sound, maybe say something. */
export function poke(s: Sprite, how: 'talk' | 'colour'): void {
  const c = castFor(s.id);
  const name = c.taps[s.said % c.taps.length];
  react(s, name);
  if (!c.actor && !c.lines.length) { tone(s.said, 0.08, c.pitch * (1 + 0.12 * (s.said % 4))); s.said++; return; }
  const pool = how === 'colour' && c.thanks.length ? c.thanks : c.lines;
  if (how === 'talk' || Math.random() < 0.4) {
    if (pool.length) {
      say(s, pool[Math.floor(Math.random() * pool.length)]);
      talk(c.pitch, 3 + Math.floor(Math.random() * 3));
    }
  } else tone(s.said, 0.1, c.pitch);
  if (how === 'talk') burst(s.ox + s.bw / 2, s.oy + s.bh * 0.35, 8, false);
  s.said++;
}

function merge(into: Pose, p: PosePart): void {
  into.dx += p.dx ?? 0; into.dy += p.dy ?? 0; into.rot += p.rot ?? 0; into.sx *= p.sx ?? 1; into.sy *= p.sy ?? 1; into.a *= p.a ?? 1;
}

function loop(now: number): void {
  const t = now / 1000;
  if (!reduceMotion) {
    // With no finger on the page, the camera drifts on its own so depth is still visible.
    if (now - par.lastInput > 2500) { par.tx = 0.5 * Math.sin(t * 0.45); par.ty = 0.2 * Math.sin(t * 0.31); }
    par.x += (par.tx - par.x) * 0.06; par.y += (par.ty - par.y) * 0.06;
  }
  for (const s of sprites) {
    const c = castFor(s.id), p: Pose = { ...REST };
    if (!reduceMotion && !s.hold) {
      merge(p, c.idle(t, s.seed));
      p.dx += par.x * c.depth * 16; p.dy += par.y * c.depth * 9;
    }
    for (let i = s.reacts.length - 1; i >= 0; i--) {
      const r = s.reacts[i], k = (now - r.t0) / r.dur;
      if (k >= 1) s.reacts.splice(i, 1); else merge(p, r.fn(k));
    }
    if (s.hold) {
      const q = s.pose, f = 0.3; // settle gently so a brush stroke has something still to paint on
      p.dx = q.dx + (p.dx - q.dx) * f; p.dy = q.dy + (p.dy - q.dy) * f; p.rot = q.rot + (p.rot - q.rot) * f;
      p.sx = q.sx + (p.sx - q.sx) * f; p.sy = q.sy + (p.sy - q.sy) * f;
    }
    s.pose = p;
    applyPose(s);
  }
  requestAnimationFrame(loop);
}

export function startAnim(): void { requestAnimationFrame(loop); }
