import type { Game, GameApi, GameDef } from './engine';
import { drawSnap } from './draw';

interface Note { lane: number; pitch: number; y: number; state: 'fall' | 'hit' | 'miss'; t: number }

// A little tune in the pentatonic scale (0..5). Low pitches go to the left lane, high to the right.
const TUNE = [0, 2, 3, 2, 0, 2, 3, 5, 4, 3, 2, 3, 0, 0, 2, 3, 5, 4, 3, 2, 0, 2, 3, 2, 0];
const LINE = 520, TOP = 150, FALL = 1.7, STEP = 0.95;

function make(g: GameApi): Game {
  const { ctx: c, W, H } = g;
  const kol = g.kolobok(), wolf = g.snap('wolf');
  const laneW = W / 3, notes: Note[] = [];
  let t = 0, next = 0, hits = 0, spawned = 0, wob = 0, pulse = [0, 0, 0];
  const speed = (LINE - TOP) / FALL;
  g.hud(`Notes 0 / ${TUNE.length}`);

  return {
    down(x) {
      const lane = Math.max(0, Math.min(2, Math.floor(x / laneW)));
      pulse[lane] = 0.25;
      let best: Note | null = null;
      for (const n of notes) if (n.state === 'fall' && n.lane === lane && Math.abs(n.y - LINE) < 85 && (!best || Math.abs(n.y - LINE) < Math.abs(best.y - LINE))) best = n;
      if (best) {
        best.state = 'hit'; best.t = 0; hits++; wob = 0.4; g.hud(`Notes ${hits} / ${TUNE.length}`);
        g.tone(best.pitch, 0.18); g.burst(lane * laneW + laneW / 2, LINE, 10, ['#f2b947', '#fff', '#f28b82']);
      } else g.tone(lane * 2 + 1, 0.05);
    },
    update(dt) {
      t += dt; wob = Math.max(0, wob - dt); pulse = pulse.map((p) => Math.max(0, p - dt));
      if (spawned < TUNE.length && t >= next) {
        const p = TUNE[spawned]; notes.push({ lane: Math.min(2, Math.floor(p / 2)), pitch: p, y: TOP, state: 'fall', t: 0 });
        spawned++; next += STEP * (spawned % 8 === 0 ? 1.4 : 1);
      }
      for (const n of notes) {
        if (n.state === 'fall') { n.y += speed * dt; if (n.y > LINE + 90) { n.state = 'miss'; n.t = 0; } }
        else n.t += dt;
      }
      for (let i = notes.length - 1; i >= 0; i--) if (notes[i].t > 0.5) notes.splice(i, 1);
      if (spawned >= TUNE.length && !notes.some((n) => n.state === 'fall')) g.finish(hits >= 20 ? 3 : hits >= 12 ? 2 : 1, hits >= 20 ? 'The Wolf is in tears of joy!' : undefined);
    },
    draw() {
      const bgc = c.createLinearGradient(0, 0, 0, H); bgc.addColorStop(0, '#273c75'); bgc.addColorStop(1, '#13221c');
      c.fillStyle = bgc; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc((i * 97) % W, (i * 53) % 130 + 10, 1.5 + (i % 3) * 0.5, 0, 6.283); c.fill(); }
      for (let l = 0; l < 3; l++) {
        c.fillStyle = `rgba(255,255,255,${0.05 + pulse[l] * 0.5})`; c.fillRect(l * laneW + 4, TOP, laneW - 8, H - TOP);
      }
      c.strokeStyle = '#f2b947'; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(0, LINE); c.lineTo(W, LINE); c.stroke(); c.setLineDash([]);
      for (let l = 0; l < 3; l++) { c.strokeStyle = 'rgba(242,185,71,.8)'; c.lineWidth = 4; c.beginPath(); c.arc(l * laneW + laneW / 2, LINE, 34, 0, 6.283); c.stroke(); }
      for (const n of notes) {
        const x = n.lane * laneW + laneW / 2;
        c.save(); c.translate(x, n.y);
        if (n.state === 'hit') { c.globalAlpha = 1 - n.t * 2; c.scale(1 + n.t * 1.2, 1 + n.t * 1.2); } else if (n.state === 'miss') c.globalAlpha = 0.5 - n.t;
        const col = ['#f28b82', '#ffd86b', '#a8d672'][n.lane];
        c.fillStyle = col; c.strokeStyle = '#1d1a17'; c.lineWidth = 3;
        c.beginPath(); c.arc(0, 0, 26, 0, 6.283); c.fill(); c.stroke();
        c.fillStyle = '#1d1a17'; c.beginPath(); c.ellipse(-3, 6, 9, 7, -0.4, 0, 6.283); c.fill(); c.fillRect(4, -18, 3.5, 25);
        c.beginPath(); c.moveTo(7, -18); c.quadraticCurveTo(20, -14, 18, 0); c.lineWidth = 3.5; c.stroke();
        c.restore();
      }
      if (wolf) drawSnap(c, wolf, W / 2 + 40, 78, (120 * wolf.w) / wolf.h, Math.sin(t * 2) * 0.03 + (wob > 0 ? Math.sin(wob * 40) * 0.08 : 0));
      const open = wob > 0;
      drawSnap(c, kol, W / 2, H - 62, 78, Math.sin(t * 4) * 0.06 * (open ? 2 : 1), open ? 0.92 : 1, open ? 1.12 : 1);
    },
  };
}

export const wolfGame: GameDef = { title: 'Sing the song', hint: 'Tap each note when it reaches the line', make };
