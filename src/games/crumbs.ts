import type { Game, GameApi, GameDef } from './engine';
import { drawSnap, label, rrect } from './draw';

interface Item { x: number; y: number; vy: number; kind: 'crumb' | 'puff'; ph: number; r: number; dead: number }

const GOAL = 15, TIME = 30;

function make(g: GameApi): Game {
  const { ctx: c, W, H } = g;
  const kol = g.kolobok();
  const items: Item[] = [];
  let tx = W / 2, x = W / 2, caught = 0, left = TIME, spawn = 0.4, t = 0, cheer = 0, prev = x;
  const trayY = H - 120, trayW = 128;

  const spawnOne = (): void => {
    const puff = Math.random() < 0.3;
    items.push({ x: 30 + Math.random() * (W - 60), y: -20, vy: puff ? 90 + Math.random() * 40 : 140 + Math.random() * 70, kind: puff ? 'puff' : 'crumb', ph: Math.random() * 6, r: puff ? 20 : 11, dead: 0 });
  };
  const done = (): void => g.finish(caught >= GOAL ? 3 : caught >= 9 ? 2 : 1, caught >= GOAL ? 'Grandma is thrilled!' : undefined);
  g.hud(`0 / ${GOAL}`);

  return {
    down(px) { tx = px; },
    move(px) { tx = px; },
    update(dt) {
      t += dt; left -= dt; spawn -= dt; cheer = Math.max(0, cheer - dt);
      if (spawn <= 0) { spawnOne(); spawn = 0.55 + Math.random() * 0.4; }
      prev = x; x += (tx - x) * Math.min(1, dt * 14);
      for (const it of items) {
        if (it.dead) { it.dead += dt; continue; }
        it.y += it.vy * dt; it.x += it.kind === 'puff' ? Math.sin(t * 2 + it.ph) * 24 * dt : 0;
        if (it.y > trayY - 14 && it.y < trayY + 26 && Math.abs(it.x - x) < trayW / 2 + it.r * 0.5) {
          it.dead = 0.001; caught++; cheer = 0.35; g.hud(`${caught} / ${GOAL}`);
          g.burst(it.x, trayY - 10, it.kind === 'puff' ? 10 : 6, it.kind === 'puff' ? ['#fff', '#f7f0e3'] : ['#c8702a', '#e39b3b', '#f2b947']);
          g.tone((caught * 2) % 8, 0.12);
          if (caught >= GOAL) done();
        } else if (it.y > H - 40) it.dead = 0.001;
      }
      for (let i = items.length - 1; i >= 0; i--) if (items[i].dead > 0.4) items.splice(i, 1);
      if (left <= 0) done();
    },
    draw() {
      const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#f6e7c8'); sky.addColorStop(1, '#e8c58f');
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      // oven window glow
      c.fillStyle = '#c8702a'; rrect(c, 40, 40, 320, 150, 24); c.fill(); c.fillStyle = '#ffb347'; rrect(c, 58, 58, 284, 114, 16); c.fill();
      c.fillStyle = '#8a4b22'; rrect(c, 0, H - 70, W, 70, 0); c.fill();
      for (const it of items) {
        c.save(); c.globalAlpha = it.dead ? Math.max(0, 1 - it.dead * 2.5) : 1;
        if (it.kind === 'crumb') {
          c.translate(it.x, it.y); c.rotate(t * 2 + it.ph); c.fillStyle = '#c8702a'; c.strokeStyle = '#1d1a17'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(-it.r, -it.r * 0.4); c.lineTo(it.r * 0.3, -it.r); c.lineTo(it.r, it.r * 0.5); c.lineTo(-it.r * 0.5, it.r); c.closePath(); c.fill(); c.stroke();
        } else {
          c.fillStyle = '#fff'; c.strokeStyle = '#d8cdb8'; c.lineWidth = 2;
          for (const [dx, dy, rr] of [[0, 0, 1], [-0.8, 0.3, 0.7], [0.8, 0.2, 0.75], [0.1, -0.7, 0.7]] as const) { c.beginPath(); c.arc(it.x + dx * it.r, it.y + dy * it.r, it.r * rr, 0, 6.283); c.fill(); c.stroke(); }
        }
        c.restore();
      }
      // tray
      const lean = Math.max(-0.2, Math.min(0.2, (x - prev) * 0.03));
      c.save(); c.translate(x, trayY); c.rotate(lean);
      c.fillStyle = '#b87a3d'; c.strokeStyle = '#1d1a17'; c.lineWidth = 3;
      rrect(c, -trayW / 2, 0, trayW, 22, 10); c.fill(); c.stroke();
      c.fillStyle = '#d9a566'; rrect(c, -trayW / 2 + 8, -8, trayW - 16, 14, 7); c.fill(); c.stroke();
      c.restore();
      label(c, `${Math.ceil(Math.max(0, left))}s`, W - 40, 24, 20, '#6b3d1a');
      const k = cheer > 0 ? 1 + Math.sin((cheer / 0.35) * Math.PI) * 0.18 : 1;
      drawSnap(c, kol, 52, H - 74 - (cheer > 0 ? 10 * Math.sin((cheer / 0.35) * Math.PI) : 0), 70, Math.sin(t * 3) * 0.08, k, 2 - k);
    },
  };
}

export const crumbsGame: GameDef = { title: 'Catch the crumbs', hint: "Drag Grandma's tray to catch the crumbs", make };
