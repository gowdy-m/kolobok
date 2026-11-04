import type { Game, GameApi, GameDef } from './engine';
import { daisy, drawSnap, label, lolly } from './draw';

interface Thing { x: number; y: number; kind: 'puddle' | 'lolly' | 'daisy'; r: number; gone: boolean }
const TIME = 25;

function make(g: GameApi): Game {
  const { ctx: c, W, H } = g;
  const kol = g.kolobok();
  const things: Thing[] = [];
  const ky = H - 150, kr = 30;
  let tx = W / 2, x = W / 2, left = TIME, spawn = 0.3, scroll = 0, flowers = 0, bumps = 0, inv = 0, stumble = 0, rot = 0, shake = 0, t = 0;
  const road = { l: 40, r: W - 40 };

  const add = (): void => {
    const roll = Math.random();
    const kind: Thing['kind'] = roll < 0.45 ? 'daisy' : roll < 0.75 ? 'puddle' : 'lolly';
    things.push({ x: road.l + 30 + Math.random() * (road.r - road.l - 60), y: -50, kind, r: kind === 'puddle' ? 34 : kind === 'lolly' ? 22 : 24, gone: false });
  };
  g.hud('Daisies 0');

  return {
    down(px) { tx = px; },
    move(px) { tx = px; },
    update(dt) {
      t += dt; left -= dt; inv = Math.max(0, inv - dt); stumble = Math.max(0, stumble - dt); shake = Math.max(0, shake - dt);
      const speed = (190 + (TIME - left) * 5) * (stumble > 0 ? 0.45 : 1);
      scroll += speed * dt; rot += (speed / kr) * dt;
      x += (tx - x) * Math.min(1, dt * 9); x = Math.max(road.l + kr, Math.min(road.r - kr, x));
      spawn -= dt; if (spawn <= 0) { add(); spawn = 0.45 + Math.random() * 0.35; }
      for (const th of things) {
        th.y += speed * dt;
        if (th.gone) continue;
        const d = Math.hypot(th.x - x, th.y - ky);
        if (th.kind === 'daisy' && d < th.r + kr) {
          th.gone = true; flowers++; g.hud(`Daisies ${flowers}`); g.burst(th.x, th.y, 8, ['#fff', '#f2b947']); g.tone((flowers * 2) % 8, 0.12);
        } else if (th.kind !== 'daisy' && d < th.r * 0.8 + kr * 0.7 && inv <= 0) {
          inv = 1.2; stumble = 0.7; bumps++; shake = g.reduce ? 0 : 0.35; g.tone(0, 0.12); g.burst(x, ky, th.kind === 'puddle' ? 12 : 6, th.kind === 'puddle' ? ['#6fb7e0', '#bfe3f2'] : ['#f28b82']);
        }
      }
      for (let i = things.length - 1; i >= 0; i--) if (things[i].y > H + 60) things.splice(i, 1);
      if (left <= 0) g.finish(flowers >= 12 ? 3 : flowers >= 6 ? 2 : 1);
    },
    draw() {
      c.fillStyle = '#a8d672'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e3c58b'; c.fillRect(road.l, 0, road.r - road.l, H);
      c.fillStyle = '#c9a76b';
      for (let y = -80 + (scroll % 80); y < H; y += 80) { c.fillRect(W / 2 - 4, y, 8, 38); }
      c.fillStyle = '#5faf5a'; c.fillRect(0, 0, road.l - 6, H); c.fillRect(road.r + 6, 0, W - road.r, H);
      for (let y = -120 + ((scroll * 1.0) % 120); y < H; y += 120) {
        c.fillStyle = '#2e7d4f'; c.beginPath(); c.arc(16, y, 12, 0, 6.283); c.arc(W - 16, y + 60, 12, 0, 6.283); c.fill();
      }
      for (const th of things) {
        if (th.gone) continue;
        if (th.kind === 'puddle') {
          c.fillStyle = '#6fb7e0'; c.strokeStyle = '#3a6fb0'; c.lineWidth = 3; c.beginPath(); c.ellipse(th.x, th.y, th.r, th.r * 0.6, 0, 0, 6.283); c.fill(); c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(th.x - 8, th.y - 3, 8, 3.5, 5); c.stroke();
        } else if (th.kind === 'lolly') lolly(c, th.x, th.y - 6, th.r);
        else daisy(c, th.x, th.y, th.r, Math.sin(t * 2 + th.x) * 0.3);
      }
      const sh = shake > 0 ? Math.sin(t * 70) * 5 : 0;
      c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(x, ky + kr, kr * 0.9, 8, 0, 0, 6.283); c.fill();
      c.globalAlpha = inv > 0 && Math.floor(inv * 10) % 2 === 0 ? 0.55 : 1;
      drawSnap(c, kol, x + sh, ky, kr * 2.3, rot);
      c.globalAlpha = 1;
      label(c, `${Math.ceil(Math.max(0, left))}s`, W - 40, 24, 20, '#13221c');
      if (bumps > 0) label(c, 'oops!'.repeat(inv > 0.8 ? 1 : 0), x, ky - 60, 22, '#fff');
    },
  };
}

export const rollGame: GameDef = { title: 'Roll downhill', hint: 'Drag left and right: dodge puddles and lollipops', make };
