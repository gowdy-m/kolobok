import { W, H, INK, reduceMotion } from '../config';
import { ectx, toCanvas } from '../canvas';
import { eyes } from '../engine/lineart';

const look = { x: W / 2, y: H * 0.3 };
let lastInput = -1e9;
let wander = { x: W / 2, y: H / 2, t: 0 };
const blinks = new Map<number, { next: number; until: number }>();

/** Point every Kolobok's gaze at a screen position (finger or mouse). */
export function lookAt(clientX: number, clientY: number): void {
  const [x, y] = toCanvas(clientX, clientY);
  look.x = x; look.y = y; lastInput = performance.now();
}

function frame(now: number): void {
  ectx.clearRect(0, 0, W, H);
  let tx = look.x, ty = look.y;
  if (now - lastInput > 2600) {
    // Nobody is touching him: let his eyes drift around the page.
    if (now > wander.t) wander = { x: W * (0.1 + Math.random() * 0.8), y: H * (0.1 + Math.random() * 0.8), t: now + 900 + Math.random() * 2200 };
    tx = wander.x; ty = wander.y;
  }
  for (const e of eyes) {
    let b = blinks.get(e.group);
    if (!b) { b = { next: now + 1500 + Math.random() * 3000, until: 0 }; blinks.set(e.group, b); }
    if (now > b.next) { b.until = now + 140; b.next = now + (Math.random() < 0.2 ? 260 : 2400 + Math.random() * 3800); }
    const closed = !reduceMotion && now < b.until;

    const px0 = e.cx + e.bdx, py0 = e.cy + e.bdy;
    const dx = tx - px0, dy = ty - py0, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220);
    const mx = (e.rx - e.pr) * 0.9, my = (e.ry - e.pr) * (e.smug ? 0.5 : 0.85);
    const gx = (dx / d) * mx * k, gy = Math.max(e.smug ? -2 : -my, (dy / d) * my * k);
    const ease = reduceMotion ? 1 : 0.2;
    e.ox += (gx - e.ox) * ease; e.oy += (gy - e.oy) * ease;

    ectx.save();
    ectx.beginPath(); ectx.ellipse(e.cx, e.cy, e.rx - 3, e.ry - 3, 0, 0, Math.PI * 2); ectx.clip();
    if (e.smug) { ectx.beginPath(); ectx.rect(e.cx - e.rx, e.cy + 4, e.rx * 2, e.ry); ectx.clip(); }
    if (closed) {
      const ly = e.smug ? e.cy + e.ry * 0.45 : e.cy + e.ry * 0.1;
      ectx.strokeStyle = INK; ectx.lineWidth = 6; ectx.lineCap = 'round';
      ectx.beginPath(); ectx.moveTo(e.cx - e.rx, ly); ectx.quadraticCurveTo(e.cx, ly + e.ry * 0.35, e.cx + e.rx, ly); ectx.stroke();
    } else {
      const x = px0 + e.ox, y = py0 + e.oy;
      ectx.fillStyle = INK; ectx.beginPath(); ectx.arc(x, y, e.pr, 0, Math.PI * 2); ectx.fill();
      ectx.fillStyle = '#fff'; ectx.beginPath(); ectx.arc(x - e.pr * 0.35, y - e.pr * 0.4, e.pr * 0.33, 0, Math.PI * 2); ectx.fill();
    }
    ectx.restore();
  }
  requestAnimationFrame(frame);
}

export function startEyes(): void {
  requestAnimationFrame(frame);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') lookAt(e.clientX, e.clientY); });
}
