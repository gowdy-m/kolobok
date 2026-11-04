import type { Game, GameApi, GameDef } from './engine';
import { biscuit, cup, drawSnap, heart, label, rrect, teapot, type Snap } from './draw';

interface Card { kind: number; flip: number; up: boolean; done: boolean; x: number; y: number; pop: number }
const CW = 110, CH = 130, GAP = 14, X0 = 21, Y0 = 44;

function make(g: GameApi): Game {
  const { ctx: c, W, H } = g;
  const kol = g.kolobok(), fox = g.snap('fox');
  const kinds = [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5];
  for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  const cards: Card[] = kinds.map((kind, i) => ({ kind, flip: 1, up: true, done: false, x: X0 + (i % 3) * (CW + GAP), y: Y0 + Math.floor(i / 3) * (CH + GAP), pop: 0 }));
  let t = 0, preview = 1.5, moves = 0, pairs = 0, wait = 0, open: Card[] = [], resolved = false;
  g.hud('Moves 0');

  const face = (k: number, cx: number, cy: number): void => {
    const fit = (s: Snap): void => { const w = Math.min(CW - 22, ((CH - 24) * s.w) / s.h); drawSnap(c, s, cx, cy, w); };
    if (k === 0) cup(c, cx, cy, 1.05); else if (k === 1) biscuit(c, cx, cy, 1.15); else if (k === 2) heart(c, cx, cy, 2.3);
    else if (k === 3) teapot(c, cx, cy, 1.0); else if (k === 4) fit(kol);
    else if (fox) fit(fox); else { c.fillStyle = '#e07a2f'; c.beginPath(); c.arc(cx, cy, 36, 0, 6.283); c.fill(); }
  };

  return {
    down(x, y) {
      if (preview > 0 || wait > 0 || open.length >= 2) return;
      const card = cards.find((q) => !q.done && !q.up && x >= q.x && x <= q.x + CW && y >= q.y && y <= q.y + CH);
      if (!card) return;
      card.up = true; open.push(card); g.tone(card.kind + 1, 0.1);
      if (open.length === 2) { moves++; g.hud(`Moves ${moves}`); resolved = false; wait = 0.75; }
    },
    update(dt) {
      t += dt;
      if (preview > 0) { preview -= dt; if (preview <= 0) for (const q of cards) q.up = false; }
      for (const q of cards) { q.flip += ((q.up ? 1 : 0) - q.flip) * Math.min(1, dt * 14); q.pop = Math.max(0, q.pop - dt); }
      if (open.length === 2 && !resolved) {
        wait -= dt;
        if (wait <= 0) {
          resolved = true;
          const [a, b] = open;
          if (a.kind === b.kind) {
            a.done = b.done = true; a.pop = b.pop = 0.4; pairs++; g.tone(pairs + 2, 0.14);
            for (const q of [a, b]) g.burst(q.x + CW / 2, q.y + CH / 2, 10);
            if (pairs === 6) g.finish(moves <= 9 ? 3 : moves <= 13 ? 2 : 1, moves <= 9 ? 'What a memory!' : undefined);
          } else { a.up = b.up = false; g.tone(0, 0.08); }
          open = []; wait = 0;
        }
      }
    },
    draw() {
      c.fillStyle = '#f7c6d0'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff'; for (let y = 0; y < H; y += 40) for (let x = (y / 40) % 2 ? 20 : 0; x < W; x += 40) c.fillRect(x, y, 20, 20);
      c.fillStyle = 'rgba(247,198,208,.55)'; c.fillRect(0, 0, W, H);
      for (const q of cards) {
        const sx = Math.max(0.04, Math.abs(Math.cos(q.flip * Math.PI))), up = q.flip > 0.5, s = 1 + Math.sin((q.pop / 0.4) * Math.PI) * 0.12;
        c.save(); c.translate(q.x + CW / 2, q.y + CH / 2); c.scale(sx * s, s);
        c.lineWidth = 3.5; c.strokeStyle = '#1d1a17';
        if (up) {
          c.fillStyle = q.done ? '#fff7d6' : '#fff'; rrect(c, -CW / 2, -CH / 2, CW, CH, 16); c.fill(); c.stroke(); face(q.kind, 0, 0);
        } else {
          c.fillStyle = '#b83b5e'; rrect(c, -CW / 2, -CH / 2, CW, CH, 16); c.fill(); c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.5; rrect(c, -CW / 2 + 9, -CH / 2 + 9, CW - 18, CH - 18, 10); c.stroke();
          heart(c, 0, 0, 1.4, '#f7c6d0');
        }
        c.restore();
      }
      if (preview > 0) label(c, 'Remember!', W / 2, H - 18, 22, '#b83b5e');
    },
  };
}

export const teaGame: GameDef = { title: 'Tea party memory', hint: 'Flip two cards. Find all six pairs!', make };
