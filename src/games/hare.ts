import type { Game, GameApi, GameDef } from './engine';
import { drawSnap, label, rrect, type Snap } from './draw';

const POPS = 10, SPOTS = [[70, 270], [200, 270], [330, 270], [70, 470], [200, 470], [330, 470]] as const;
const HW = 112;

interface Pop { spot: number; kind: 'hare' | 'decoy'; t: number; dur: number; hit: boolean; wob: number }

/** Just the hare's ears and face, cut from her coloured hare. */
function headOf(src: Snap | null): Snap | null {
  if (!src || src.ox === undefined || src.oy === undefined) return src;
  const sx = 712 - 150 - src.ox, sy = 350 - src.oy, sw = 300, sh = 430;
  if (sx < 0 || sy < 0 || sx + sw > src.w + 40 || sy + sh > src.h + 40) return src;
  const c = document.createElement('canvas'); c.width = sw; c.height = sh;
  c.getContext('2d')?.drawImage(src.c, sx, sy, sw, sh, 0, 0, sw, sh);
  return { c, w: sw, h: sh };
}

function make(g: GameApi): Game {
  const { ctx: c, W, H } = g;
  const head = headOf(g.snap('hare'));
  const kol = g.kolobok();
  const queue: ('hare' | 'decoy')[] = [];
  for (let i = 0; i < POPS; i++) queue.push('hare');
  for (let i = 0; i < 4; i++) queue.splice(1 + Math.floor(Math.random() * queue.length), 0, 'decoy');
  let cur: Pop | null = null, gap = 0.9, last = -1, shown = 0, hits = 0, t = 0, bump = 0;
  const hh = head ? (HW * head.h) / head.w : 150;
  g.hud(`Hares 0 / ${POPS}`);

  const rise = (p: Pop): number => {
    const up = Math.min(1, p.t / 0.22), dn = Math.min(1, (p.dur - p.t) / 0.22);
    const k = Math.max(0, Math.min(up, dn)); return 1 - (1 - k) * (1 - k);
  };

  return {
    down(x, y) {
      if (!cur || cur.hit) return;
      const [sx, sy] = SPOTS[cur.spot], k = rise(cur);
      const top = sy - hh * k + 20;
      if (k > 0.35 && Math.abs(x - sx) < HW / 2 + 12 && y > top - 14 && y < sy + 30) {
        if (cur.kind === 'hare') {
          cur.hit = true; cur.t = Math.max(cur.t, cur.dur - 0.45); hits++; g.hud(`Hares ${hits} / ${POPS}`);
          g.burst(sx, sy - hh * k * 0.6, 14); g.tone((hits * 2) % 8, 0.14); bump = 0.3;
        } else { cur.wob = 0.5; g.tone(7, 0.08); }
      }
    },
    update(dt) {
      t += dt; bump = Math.max(0, bump - dt);
      if (cur) {
        cur.t += dt; cur.wob = Math.max(0, cur.wob - dt);
        if (cur.t >= cur.dur) { if (cur.kind === 'hare') shown++; cur = null; gap = 0.35 + Math.random() * 0.45; }
      } else if (shown >= POPS) { g.finish(hits >= 8 ? 3 : hits >= 5 ? 2 : 1, hits >= 8 ? 'Sharp eyes!' : undefined); }
      else if ((gap -= dt) <= 0) {
        const kind = queue.shift() ?? 'hare';
        let spot = Math.floor(Math.random() * SPOTS.length); if (spot === last) spot = (spot + 1 + Math.floor(Math.random() * 5)) % SPOTS.length;
        last = spot; cur = { spot, kind, t: 0, dur: Math.max(0.95, 1.55 - shown * 0.06), hit: false, wob: 0 };
      }
    },
    draw() {
      const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#bfe3f2'); sky.addColorStop(0.5, '#e6f2d2'); sky.addColorStop(0.5, '#a8d672'); sky.addColorStop(1, '#5faf5a');
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      for (let i = 0; i < SPOTS.length; i++) {
        const [sx, sy] = SPOTS[i];
        c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.ellipse(sx, sy + 66, 62, 14, 0, 0, 6.283); c.fill();
        if (cur && cur.spot === i) {
          const k = rise(cur);
          c.save(); c.beginPath(); c.rect(0, 0, W, sy + 28); c.clip();
          const dy = sy + 20 - hh * k + (cur.hit ? 0 : 0);
          if (cur.kind === 'hare') {
            if (head) drawSnap(c, head, sx, dy + hh / 2, HW, Math.sin(t * 9) * 0.04 * (cur.hit ? 0 : 1), 1 + bump * 0.5, 1 - bump * 0.4);
            else { c.fillStyle = '#e8dcc8'; c.beginPath(); c.arc(sx, dy + hh / 2, 40, 0, 6.283); c.fill(); }
          } else {
            const by = sy + 24 - 64 * k, w = Math.sin(cur.wob * 30) * (cur.wob > 0 ? 0.3 : 0);
            c.save(); c.translate(sx, by); c.rotate(w); c.fillStyle = '#6fb7e0'; c.strokeStyle = '#1d1a17'; c.lineWidth = 3;
            c.beginPath(); c.arc(0, 0, 26, 0, 6.283); c.fill(); c.stroke();
            c.fillStyle = '#f2b947'; c.beginPath(); c.moveTo(20, -4); c.lineTo(38, 2); c.lineTo(20, 8); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#fff'; c.beginPath(); c.arc(8, -8, 5, 0, 6.283); c.fill(); c.fillStyle = '#1d1a17'; c.beginPath(); c.arc(9, -8, 2.5, 0, 6.283); c.fill(); c.restore();
          }
          c.restore();
        }
        // the cover
        c.lineWidth = 3.5; c.strokeStyle = '#1d1a17';
        const kind = i % 3;
        if (kind === 0) { c.fillStyle = '#2e7d4f'; c.beginPath(); c.ellipse(sx, sy + 40, 62, 50, 0, 0, 6.283); c.fill(); c.stroke(); c.fillStyle = '#5faf5a'; c.beginPath(); c.ellipse(sx - 14, sy + 30, 30, 22, 0, 0, 6.283); c.fill(); }
        else if (kind === 1) {
          c.fillStyle = '#f7f0e3'; rrect(c, sx - 14, sy + 14, 28, 52, 8); c.fill(); c.stroke();
          c.fillStyle = '#e4572e'; c.beginPath(); c.ellipse(sx, sy + 20, 60, 36, 0, Math.PI, 6.283 * 1.0); c.lineTo(sx + 60, sy + 22); c.quadraticCurveTo(sx, sy + 40, sx - 60, sy + 22); c.fill(); c.stroke();
          c.fillStyle = '#fff'; for (const [dx, dy] of [[-30, 0], [0, -14], [30, 2]] as const) { c.beginPath(); c.arc(sx + dx, sy + 14 + dy * 0.6, 7, 0, 6.283); c.fill(); }
        } else { c.fillStyle = '#b87a3d'; rrect(c, sx - 56, sy + 8, 112, 62, 14); c.fill(); c.stroke(); c.fillStyle = '#d9a566'; c.beginPath(); c.ellipse(sx, sy + 10, 56, 14, 0, 0, 6.283); c.fill(); c.stroke(); c.beginPath(); c.arc(sx, sy + 10, 8, 0, 6.283); c.stroke(); }
      }
      drawSnap(c, kol, W - 46, H - 70, 64, Math.sin(t * 2) * 0.1);
      label(c, `${Math.min(shown + (cur?.kind === 'hare' ? 1 : 0), POPS)}/${POPS}`, 40, 24, 20, '#13221c');
    },
  };
}

export const hareGame: GameDef = { title: 'Hare peek-a-boo', hint: 'Tap the hare before it hides. Birds are decoys!', make };
