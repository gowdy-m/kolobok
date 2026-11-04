import type { Game, GameApi, GameDef } from './engine';
import { bee, drawSnap, honey, label } from './draw';

interface Bee { x: number; y: number; vx: number; vy: number; ph: number; sp: number }
interface Drop { x: number; y: number; life: number }
const TIME = 25;

function make(g: GameApi): Game {
  const { ctx: c, W, H } = g;
  const kol = g.kolobok(), bearS = g.snap('bear'), beeS = g.snap('bee1');
  const bees: Bee[] = [];
  const drops: Drop[] = [];
  let kx = W / 2, ky = H - 160, tx = kx, ty = ky, left = TIME, t = 0, hon = 0, bumps = 0, inv = 0, shake = 0, dropT = 0.6, rot = 0;
  const addBee = (): void => { bees.push({ x: Math.random() < 0.5 ? -20 : W + 20, y: 60 + Math.random() * 200, vx: 0, vy: 0, ph: Math.random() * 6, sp: 46 + Math.random() * 26 }); };
  addBee(); addBee();
  g.hud('Honey 0');

  const setT = (x: number, y: number): void => { tx = Math.max(30, Math.min(W - 30, x)); ty = Math.max(70, Math.min(H - 60, y - 36)); };
  return {
    down: setT, move(x, y) { setT(x, y); },
    update(dt) {
      t += dt; left -= dt; inv = Math.max(0, inv - dt); shake = Math.max(0, shake - dt);
      if (t > 8 && bees.length < 3) addBee(); if (t > 16 && bees.length < 4) addBee();
      const ox = kx; kx += (tx - kx) * Math.min(1, dt * 7); ky += (ty - ky) * Math.min(1, dt * 7); rot += (kx - ox) * 0.05;
      for (const b of bees) {
        const dx = kx - b.x, dy = ky - b.y, d = Math.hypot(dx, dy) || 1;
        b.vx += ((dx / d) * b.sp + Math.sin(t * 2.3 + b.ph) * 60 - b.vx) * Math.min(1, dt * 1.6);
        b.vy += ((dy / d) * b.sp + Math.cos(t * 1.9 + b.ph * 2) * 60 - b.vy) * Math.min(1, dt * 1.6);
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (d < 48 && inv <= 0) {
          inv = 1.2; bumps++; shake = g.reduce ? 0 : 0.4; g.tone(0, 0.12); g.burst(kx, ky, 8, ['#ffd86b', '#fff']);
          b.vx = -(dx / d) * 320; b.vy = -(dy / d) * 320;
        }
      }
      dropT -= dt;
      if (dropT <= 0 && drops.length < 3) { drops.push({ x: 40 + Math.random() * (W - 80), y: 100 + Math.random() * (H - 260), life: 6 }); dropT = 1.1 + Math.random(); }
      for (const d of drops) {
        d.life -= dt;
        if (Math.hypot(d.x - kx, d.y - ky) < 46) { d.life = 0; hon++; g.hud(`Honey ${hon}`); g.tone((hon * 2) % 8, 0.12); g.burst(d.x, d.y, 8, ['#f2a81f', '#ffd86b']); }
      }
      for (let i = drops.length - 1; i >= 0; i--) if (drops[i].life <= 0) drops.splice(i, 1);
      if (left <= 0) g.finish(hon >= 8 && bumps <= 4 ? 3 : hon >= 4 ? 2 : 1, hon >= 8 ? 'Sweet and unsquashed!' : undefined);
    },
    draw() {
      const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#f6e7c8'); sky.addColorStop(0.45, '#cfe8a8'); sky.addColorStop(1, '#5faf5a');
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      if (bearS) drawSnap(c, bearS, W - 90, H - 120, 170, 0, 1, 1, 0.45);
      for (const d of drops) { c.globalAlpha = Math.min(1, d.life); honey(c, d.x, d.y + Math.sin(t * 4 + d.x) * 3, 1.3); c.globalAlpha = 1; }
      const sh = shake > 0 ? Math.sin(t * 70) * 6 : 0;
      c.globalAlpha = inv > 0 && Math.floor(inv * 10) % 2 === 0 ? 0.6 : 1;
      drawSnap(c, kol, kx + sh, ky, 70, Math.sin(rot) * 0.4 + (shake > 0 ? Math.sin(t * 50) * 0.2 : 0));
      c.globalAlpha = 1;
      bees.forEach((b, i) => { if (beeS && i % 2) drawSnap(c, beeS, b.x, b.y + Math.sin(t * 20 + b.ph) * 2, 50, Math.sin(t * 12 + b.ph) * 0.15); else bee(c, b.x, b.y + Math.sin(t * 20 + b.ph) * 2, 1, t * 40 + b.ph); });
      label(c, `${Math.ceil(Math.max(0, left))}s`, W - 40, 24, 20, '#13221c');
      if (inv > 0.9) label(c, 'bzzz!', kx, ky - 54, 22, '#fff');
    },
  };
}

export const beesGame: GameDef = { title: 'Bee dodge', hint: 'Drag Kolobok away from the bees. Grab the honey!', make };
