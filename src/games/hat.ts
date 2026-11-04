import type { Game, GameApi, GameDef } from './engine';
import { drawSnap, fallbackKolobok, label, rrect } from './draw';

type Kind = 'hat' | 'scarf' | 'tie';
interface Item { kind: Kind; hx: number; hy: number; x: number; y: number; vx: number; vy: number; rot: number; vr: number; state: 'tray' | 'drag' | 'back' | 'on' | 'slide' | 'gone'; t: number }

function drawItem(c: CanvasRenderingContext2D, kind: Kind, s: number): void {
  c.save(); c.scale(s, s); c.lineWidth = 3.5 / s; c.strokeStyle = '#1d1a17'; c.lineJoin = 'round';
  if (kind === 'hat') {
    c.fillStyle = '#273c75'; rrect(c, -34, -52, 68, 62, 6); c.fill(); c.stroke();
    c.fillStyle = '#e4572e'; c.fillRect(-34, -8, 68, 14); c.strokeRect(-34, -8, 68, 14);
    c.fillStyle = '#273c75'; c.beginPath(); c.ellipse(0, 10, 56, 11, 0, 0, 6.283); c.fill(); c.stroke();
  } else if (kind === 'scarf') {
    c.fillStyle = '#e4572e'; rrect(c, -62, -14, 124, 28, 14); c.fill(); c.stroke();
    c.fillStyle = '#f7c6d0'; for (let x = -44; x <= 44; x += 22) c.fillRect(x, -13, 8, 26);
    c.fillStyle = '#e4572e'; rrect(c, 24, 6, 26, 56, 8); c.fill(); c.stroke(); c.fillStyle = '#f7c6d0'; c.fillRect(25, 40, 24, 6);
  } else {
    c.fillStyle = '#6fb7e0'; c.beginPath(); c.moveTo(-14, -6); c.lineTo(14, -6); c.lineTo(22, 52); c.lineTo(0, 66); c.lineTo(-22, 52); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#3a6fb0'; rrect(c, -15, -16, 30, 20, 6); c.fill(); c.stroke();
    c.strokeStyle = '#f7f0e3'; c.lineWidth = 3 / s; c.beginPath(); c.moveTo(-10, 18); c.lineTo(10, 30); c.moveTo(-12, 34); c.lineTo(12, 46); c.stroke();
  }
  c.restore();
}

function make(g: GameApi): Game {
  const { ctx: c, W, H } = g;
  const src = g.snap('kolobok');
  let tint: string | undefined;
  if (src && src.ox !== undefined && src.oy !== undefined) {
    try {
      const x = Math.round(430 * 1.25 - src.ox), y = Math.round(735 * 1.25 - src.oy);
      const d = src.c.getContext('2d')?.getImageData(x, y, 1, 1).data;
      if (d && d[3] > 200 && d[0] + d[1] + d[2] < 735 && d[0] + d[1] + d[2] > 120) tint = `rgb(${d[0]},${d[1]},${d[2]})`;
    } catch { /* tainted or out of range: use the default */ }
  }
  const kol = fallbackKolobok(tint);
  const KX = W / 2, KY = 300, KD = 200;
  const items: Item[] = (['hat', 'scarf', 'tie'] as const).map((kind, i) => ({ kind, hx: 80 + i * 120, hy: 540, x: 80 + i * 120, y: 540, vx: 0, vy: 0, rot: 0, vr: 0, state: 'tray', t: 0 }));
  // Tint from the colour she gave the page's Kolobok body.
  let t = 0, hatOn = false, scarfDone = false, tieDone = false, drag: Item | null = null, dragId = -1, sq = 0, msg = '', msgT = 0, dx = 0, dy = 0, ended = false;
  g.hud('Hat 0 / 3');
  const progress = (): void => g.hud(`Tried ${(hatOn ? 1 : 0) + (scarfDone ? 1 : 0) + (tieDone ? 1 : 0)} / 3`);
  const say = (s: string): void => { msg = s; msgT = 2.4; };
  const wob = g.reduce ? 0.35 : 1.0;

  return {
    down(x, y, id) {
      if (drag) return;
      const it = items.find((q) => (q.state === 'tray' || q.state === 'back') && Math.hypot(q.x - x, q.y - y) < 60);
      if (!it) return;
      drag = it; dragId = id; it.state = 'drag'; dx = it.x - x; dy = it.y - y; g.tone(2, 0.08);
    },
    move(x, y, id) { if (drag && id === dragId) { drag.x = x + dx; drag.y = Math.min(H - 20, y + dy - 30); } },
    up(_x, _y, id) {
      if (!drag || id !== dragId) return;
      const it = drag; drag = null;
      if (Math.hypot(it.x - KX, it.y - KY) < 150 && it.y < 520) {
        sq = 0.4; it.t = 0;
        if (it.kind === 'hat') { it.state = 'on'; hatOn = true; it.x = KX; it.y = KY - KD * 0.43; g.burst(KX, KY - 100, 16); g.tone(5, 0.16); say('The hat stays!'); }
        else { it.state = 'on'; it.x = KX; it.y = KY + KD * 0.38; g.tone(3, 0.12); }
        progress();
      } else it.state = 'back';
    },
    update(dt) {
      t += dt; sq = Math.max(0, sq - dt); msgT = Math.max(0, msgT - dt);
      for (const it of items) {
        if (it.state === 'back') { it.x += (it.hx - it.x) * Math.min(1, dt * 12); it.y += (it.hy - it.y) * Math.min(1, dt * 12); if (Math.hypot(it.x - it.hx, it.y - it.hy) < 2) it.state = 'tray'; }
        else if (it.state === 'on' && it.kind !== 'hat') {
          it.t += dt; it.rot = Math.sin(it.t * 18) * 0.25 * Math.min(1, it.t * 3);
          if (it.t > 0.9 * wob) {
            it.state = 'slide'; it.t = 0; it.vx = it.kind === 'tie' ? 160 : -120; it.vy = 40; it.vr = it.kind === 'tie' ? 5 : -4;
            say(it.kind === 'scarf' ? 'Whoops, the scarf slid off.' : 'The tie slid off too.'); g.tone(0, 0.1);
            if (it.kind === 'scarf') scarfDone = true; else tieDone = true; progress();
          }
        } else if (it.state === 'slide') {
          it.t += dt; it.vy += 900 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
          if (it.y > H - 30) { it.state = 'gone'; it.t = 0; }
        } else if (it.state === 'gone') {
          it.t += dt;
          if (it.t > 0.7) { it.state = 'back'; it.x = it.hx; it.y = it.hy + 80; it.rot = 0; it.vr = 0; }
        }
      }
      if (!ended && hatOn && scarfDone && tieDone && !items.some((q) => q.state === 'on' && q.kind !== 'hat')) {
        ended = true; g.finish(3, 'The hat stays. Necks are overrated.');
      }
    },
    draw() {
      c.fillStyle = '#273c75'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a6fb0'; c.fillRect(0, 0, W, 40);
      c.fillStyle = '#e8dcc8'; c.fillRect(0, 440, W, H - 440); c.fillStyle = '#c9b88f'; c.fillRect(0, 440, W, 8);
      for (let x = 30; x < W; x += 90) { c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 40); c.lineTo(x, 440); c.stroke(); }
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(KX, KY + KD / 2 + 14, KD * 0.45, 14, 0, 0, 6.283); c.fill();
      const k = sq > 0 ? Math.sin((sq / 0.4) * Math.PI) * 0.1 : 0;
      drawSnap(c, kol, KX, KY, KD, Math.sin(t * 1.4) * 0.03, 1 + k, 1 - k);
      c.fillStyle = '#b87a3d'; rrect(c, 14, 480, W - 28, 120, 18); c.fill(); c.strokeStyle = '#1d1a17'; c.lineWidth = 3; c.stroke();
      const order = [...items].sort((a, b) => (a.state === 'drag' ? 1 : 0) - (b.state === 'drag' ? 1 : 0));
      for (const it of order) {
        if (it.state === 'gone') continue;
        c.save(); c.translate(it.x, it.y); c.rotate(it.rot);
        const lift = it.state === 'drag' ? 1.12 : 1; c.scale(lift, lift); drawItem(c, it.kind, it.state === 'on' && it.kind === 'hat' ? 1.35 : 1.0);
        c.restore();
      }
      if (msgT > 0) { c.globalAlpha = Math.min(1, msgT * 2); label(c, msg, W / 2, 456, 22); c.globalAlpha = 1; }
    },
  };
}

export const hatGame: GameDef = { title: 'Hat on Kolobok', hint: 'Drag the hat, scarf and tie onto Kolobok', make };
