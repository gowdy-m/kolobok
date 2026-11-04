import { W, H, INK, reduceMotion } from '../config';
import { toCanvas } from '../canvas';
import { sprites } from '../engine/layers';

const look = { x: W / 2, y: H * 0.3 };
let lastInput = -1e9;
let wander = { x: W / 2, y: H / 2, t: 0 };
const blinks = new Map<number, { next: number; until: number }>();

/** Point every character's gaze at a screen position (finger or mouse). */
export function lookAt(clientX: number, clientY: number): void {
  const [x, y] = toCanvas(clientX, clientY);
  look.x = x; look.y = y; lastInput = performance.now();
}

function frame(now: number): void {
  let gx0 = look.x, gy0 = look.y;
  if (now - lastInput > 2600) {
    // Nobody is touching: let their eyes drift around the page.
    if (now > wander.t) wander = { x: W * (0.1 + Math.random() * 0.8), y: H * (0.1 + Math.random() * 0.8), t: now + 900 + Math.random() * 2200 };
    gx0 = wander.x; gy0 = wander.y;
  }
  for (const s of sprites) {
    if (!s.eyes.length) continue;
    const c = s.ectx;
    c.clearRect(0, 0, W, H);
    // Eyes live inside the sprite, which may be hopping, so aim from where it is now.
    const tx = gx0 - s.pose.dx, ty = gy0 - s.pose.dy;
    for (const e of s.eyes) {
      let b = blinks.get(e.group);
      if (!b) { b = { next: now + 1500 + Math.random() * 3000, until: 0 }; blinks.set(e.group, b); }
      if (now > b.next) { b.until = now + 140; b.next = now + (Math.random() < 0.2 ? 260 : 2400 + Math.random() * 3800); }
      const closed = !reduceMotion && now < b.until;

      const px0 = e.cx + e.bdx, py0 = e.cy + e.bdy;
      const dx = tx - px0, dy = ty - py0, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220);
      let gx: number, gy: number;
      if (e.dot) { gx = (dx / d) * e.pr * 0.42 * k; gy = (dy / d) * e.pr * 0.42 * k; }
      else {
        const mx = (e.rx - e.pr) * 0.9, my = (e.ry - e.pr) * (e.smug ? 0.5 : 0.85);
        gx = (dx / d) * mx * k; gy = Math.max(e.smug ? -2 : -my, (dy / d) * my * k);
      }
      const ease = reduceMotion ? 1 : 0.2;
      e.ox += (gx - e.ox) * ease; e.oy += (gy - e.oy) * ease;

      c.save();
      if (!e.dot) {
        c.beginPath(); c.ellipse(e.cx, e.cy, e.rx - 3, e.ry - 3, 0, 0, Math.PI * 2); c.clip();
        if (e.smug) { c.beginPath(); c.rect(e.cx - e.rx, e.cy + 4, e.rx * 2, e.ry); c.clip(); }
      }
      if (closed) {
        c.strokeStyle = INK; c.lineCap = 'round';
        if (e.dot) {
          c.lineWidth = Math.max(4, e.pr * 0.45);
          c.beginPath(); c.moveTo(px0 - e.pr, py0); c.quadraticCurveTo(px0, py0 + e.pr * 0.9, px0 + e.pr, py0); c.stroke();
        } else {
          const ly = e.smug ? e.cy + e.ry * 0.45 : e.cy + e.ry * 0.1;
          c.lineWidth = 6;
          c.beginPath(); c.moveTo(e.cx - e.rx, ly); c.quadraticCurveTo(e.cx, ly + e.ry * 0.35, e.cx + e.rx, ly); c.stroke();
        }
      } else {
        const x = px0 + e.ox, y = py0 + e.oy;
        c.fillStyle = INK; c.beginPath(); c.arc(x, y, e.pr, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(x - e.pr * 0.35, y - e.pr * 0.4, e.pr * 0.33, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
  }
  requestAnimationFrame(frame);
}

export function startEyes(): void {
  requestAnimationFrame(frame);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') lookAt(e.clientX, e.clientY); });
}
