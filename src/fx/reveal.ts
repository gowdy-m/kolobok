import { $, W, H, state, reduceMotion } from '../config';
import { stageEl } from '../canvas';
import { castFor } from '../art/cast';
import { sprites, type Sprite } from '../engine/layers';
import { THRESHOLD, doneList, isDone, markDone, onPageLoaded, onProgress } from '../engine/progress';
import { burst } from './particles';
import { react } from './anim';
import { tone } from '../audio';

const timers: number[] = [];
let banner: HTMLElement | null = null;
const later = (ms: number, fn: () => void): void => { timers.push(window.setTimeout(fn, ms)); };

/** Stop whatever celebration is running (the page changed). */
function cancel(): void {
  timers.forEach((t) => window.clearTimeout(t)); timers.length = 0;
  banner?.remove(); banner = null;
  stageEl.querySelectorAll('.rv-heart').forEach((e) => e.remove());
}

const dotEls = (): NodeListOf<HTMLButtonElement> => document.querySelectorAll<HTMLButtonElement>('#dots button');
function updateDots(n: number, share: number): void {
  const done = doneList();
  dotEls().forEach((b, i) => {
    b.classList.toggle('done', done.includes(i));
    if (i === n) b.style.setProperty('--p', share.toFixed(3));
    else b.style.removeProperty('--p');
  });
}
const setNudge = (on: boolean): void => { $('#next').classList.toggle('nudge', on); };

const heartSvg = (c: string): string =>
  `<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="${c}" stroke="#1d1a17" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

/** Hearts flying outward from a point (paper pixels). */
function heartRing(px: number, py: number, n: number, dist: number): void {
  if (reduceMotion) return;
  const k = stageEl.offsetWidth / W, cols = ['#ff7ab8', '#ff5e5e', '#f28b82', '#ffb3d1'];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, el = document.createElement('div');
    el.className = 'rv-heart'; el.innerHTML = heartSvg(cols[i % cols.length]);
    el.style.left = `${(px / W) * 100}%`; el.style.top = `${(py / H) * 100}%`;
    stageEl.appendChild(el);
    const dx = Math.cos(a) * dist * k, dy = Math.sin(a) * dist * k;
    const anim = el.animate([
      { transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.6}px),calc(-50% + ${dy * 0.6}px)) scale(1.1)`, opacity: 1, offset: 0.4 },
      { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy - 40 * k}px)) scale(.8) rotate(${i % 2 ? 20 : -20}deg)`, opacity: 0 },
    ], { duration: 1700, delay: i * 35, easing: 'ease-out', fill: 'both' });
    anim.onfinish = () => el.remove();
    later(2600, () => el.remove());
  }
}

const centre = (s: Sprite): [number, number] => [s.ox + s.bw / 2, s.oy + s.bh / 2];

function flourish(n: number, list: Sprite[]): void {
  const by = (re: RegExp): Sprite[] => list.filter((s) => re.test(s.id));
  const kol = by(/^kolobok$/);
  switch (n) {
    case 0: // cover
      kol.forEach((s) => { react(s, 'spin'); heartRing(...centre(s), 10, 330); });
      break;
    case 1: // oven
      by(/^steam/).forEach((s, i) => later(i * 150, () => react(s, 'puff')));
      kol.forEach((s) => later(300, () => react(s, 'bighop')));
      break;
    case 2: // gate
      kol.forEach((s) => later(200, () => react(s, 'spin')));
      by(/^cloud/).forEach((s, i) => later(i * 200, () => react(s, 'slide')));
      break;
    case 3: // hare
      by(/^hare$/).forEach((s) => { later(300, () => react(s, 'bighop')); later(1100, () => react(s, 'bighop')); });
      break;
    case 4: // wolf
      by(/^note$/).forEach((s) => later(300, () => { react(s, 'floatup'); burst(...centre(s), 12, false); }));
      by(/^wolf$/).forEach((s) => later(500, () => react(s, 'bow')));
      break;
    case 5: // bear
      by(/^bee/).forEach((s, i) => { later(200 + i * 160, () => react(s, 'dash')); later(900 + i * 160, () => react(s, 'lap')); });
      by(/^bear$/).forEach((s) => { later(300, () => react(s, 'wiggle')); later(1200, () => react(s, 'wiggle')); });
      break;
    case 6: // fox
      by(/^heart/).forEach((s, i) => later(200 + i * 220, () => { react(s, 'burstout'); burst(...centre(s), 14, true); }));
      by(/^fox$/).forEach((s) => { later(300, () => react(s, 'bow')); heartRing(...centre(s), 8, 300); });
      break;
    case 7: // bonus: a hat tip
      kol.forEach((s) => later(300, () => react(s, 'bow')));
      break;
  }
}

function celebrate(n: number): void {
  cancel();
  const list = sprites.slice();
  const el = document.createElement('div'); el.className = 'toast reveal-banner';
  el.innerHTML = `<b>&#9733;</b> Page complete! <b>&#9733;</b>`;
  document.body.appendChild(el); banner = el;
  later(2800, () => { el.style.opacity = '0'; });
  later(3200, () => { el.remove(); if (banner === el) banner = null; });

  [0, 2, 4, 7].forEach((note, i) => later(i * 120, () => tone(note, 0.14)));
  later(560, () => { tone(0, 0.1); tone(2, 0.1); tone(4, 0.1); tone(7, 0.12); });
  setNudge(true);
  if (reduceMotion) { burst(W / 2, H * 0.4, 20, true); return; }

  burst(W / 2, H * 0.38, 46, true);
  [350, 800, 1300, 1900, 2400].forEach((t) => later(t, () => burst(W * (0.15 + Math.random() * 0.7), H * (0.2 + Math.random() * 0.45), 26, true)));

  list.filter((s) => /^sun/.test(s.id)).forEach((s) => react(s, 'sunspin'));
  const others = list.filter((s) => !/^sun|^steam|^note|^heart|^bee/.test(s.id));
  others.forEach((s, i) => later(150 + i * 170, () => {
    react(s, castFor(s.id).actor ? (i % 2 ? 'hop' : 'bighop') : 'boing');
  }));
  flourish(n, list);
}

export function initReveal(): void {
  onPageLoaded((n) => {
    cancel(); setNudge(false); updateDots(n, 0);
  });
  onProgress((n, share, silent) => {
    if (n !== state.cur) return;
    updateDots(n, share);
    if (share < THRESHOLD) { setNudge(false); return; }
    if (isDone(n)) return;
    markDone(n); updateDots(n, share);
    if (!silent) celebrate(n);
  });
  $('#next').addEventListener('pointerdown', () => setNudge(false));
  updateDots(state.cur, 0);
}
