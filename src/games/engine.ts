import { $, reduceMotion } from '../config';
import { sprites } from '../engine/layers';
import { store } from '../storage';
import { tone, unlockAudio } from '../audio';
import { fallbackKolobok, label, type Snap } from './draw';

/** Games are drawn on a fixed 400 x 640 canvas that is scaled to fit the screen. */
export const GW = 400;
export const GH = 640;

export interface GameApi {
  readonly W: number; readonly H: number;
  readonly ctx: CanvasRenderingContext2D;
  readonly reduce: boolean;
  /** The text shown top right (score, moves...). */
  hud(text: string): void;
  /** End the game with 1 to 3 stars (always at least 1). */
  finish(stars: number, line?: string): void;
  /** A picture of one of this page's characters, in the colours she gave it. null if the page has none. */
  snap(id: string): Snap | null;
  /** Her coloured Kolobok, or a plain one when the page has none. */
  kolobok(): Snap;
  burst(x: number, y: number, n?: number, colours?: string[]): void;
  tone(i: number, vol?: number): void;
}

export interface Game {
  update(dt: number): void;
  draw(): void;
  down?(x: number, y: number, id: number): void;
  move?(x: number, y: number, id: number): void;
  up?(x: number, y: number, id: number): void;
  destroy?(): void;
}

export interface GameDef { title: string; hint: string; make(api: GameApi): Game }

/** Copy a sprite's paint, ink and eyes onto one canvas. */
export function snapSprite(id: string): Snap | null {
  const s = sprites.find((q) => q.id === id);
  if (!s || s.bw * s.bh === 0) return null;
  const c = document.createElement('canvas'); c.width = s.bw; c.height = s.bh;
  const x = c.getContext('2d');
  if (!x) return null;
  x.drawImage(s.surface.paint, 0, 0); x.drawImage(s.ink, 0, 0); x.drawImage(s.eyesC, 0, 0);
  return { c, w: s.bw, h: s.bh, ox: s.ox, oy: s.oy };
}

// ---- best stars -------------------------------------------------------------------------------
const KEY = 'kolobok-stars';
function readStars(): Record<string, number> {
  try { const v: unknown = JSON.parse(store.get(KEY) ?? '{}'); return v && typeof v === 'object' ? (v as Record<string, number>) : {}; } catch { return {}; }
}
export const bestStars = (page: number): number => readStars()[String(page)] ?? 0;
function saveBest(page: number, n: number): void {
  const all = readStars(); if ((all[String(page)] ?? 0) >= n) return;
  all[String(page)] = n; store.set(KEY, JSON.stringify(all));
}
export const starText = (n: number): string => (n > 0 ? '★'.repeat(n) + '☆'.repeat(3 - n) : '');

// ---- particles --------------------------------------------------------------------------------
interface P { x: number; y: number; vx: number; vy: number; life: number; size: number; c: string; spin: number }

// ---- the runner -------------------------------------------------------------------------------
let running: { stop(): void } | null = null;
export const isGameOpen = (): boolean => running !== null;

export function closeGame(): void { running?.stop(); }

export function openGame(page: number, def: GameDef, onClose: () => void): void {
  closeGame(); unlockAudio();
  const root = $('#game'), cv = $<HTMLCanvasElement>('#gcv'), wrap = $('#gwrap');
  const res = $('#gres'), hudEl = $('#gscore');
  const cx = cv.getContext('2d');
  if (!cx) return;
  $('#gtitle').textContent = def.title;
  root.hidden = false; res.hidden = true; hudEl.textContent = '';

  const ac = new AbortController(), sig = ac.signal;
  let game: Game | null = null, raf = 0, last = 0, ended = false, t = 0, ratio = 1;
  let parts: P[] = [];

  const api: GameApi = {
    W: GW, H: GH, ctx: cx, reduce: reduceMotion,
    hud: (s) => { hudEl.textContent = s; },
    finish(stars, line) { if (!ended) { ended = true; window.setTimeout(() => { if (game && running === handle) showResult(Math.max(1, Math.min(3, Math.round(stars))), line); }, reduceMotion ? 100 : 700); } },
    snap: snapSprite,
    kolobok: () => snapSprite('kolobok') ?? fallbackKolobok(),
    burst(x, y, n = 14, colours = ['#fff', '#f2b947', '#f28b82', '#a8d672']) {
      for (let i = 0; i < (reduceMotion ? Math.ceil(n / 3) : n); i++) {
        const a = Math.random() * 6.283, sp = 60 + Math.random() * 160;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 1, size: 4 + Math.random() * 6, c: colours[i % colours.length], spin: Math.random() * 6 });
      }
    },
    tone: (i, vol = 0.14) => tone(i, vol),
  };

  function fit(): void {
    const r = wrap.getBoundingClientRect();
    const k = Math.min(r.width / GW, r.height / GH);
    cv.style.width = `${GW * k}px`; cv.style.height = `${GH * k}px`;
    res.style.width = cv.style.width; res.style.height = cv.style.height;
    ratio = Math.min(3, Math.max(1, window.devicePixelRatio || 1)) * Math.max(1, k);
    const bw = Math.round(GW * ratio), bh = Math.round(GH * ratio);
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
  }

  function showResult(stars: number, line?: string): void {
    saveBest(page, stars);
    $('#gstars').innerHTML = [1, 2, 3].map((i) => `<i class="${i <= stars ? 'on' : ''}" style="animation-delay:${i * 0.18}s">★</i>`).join('');
    $('#gline').textContent = line ?? (stars === 3 ? 'Perfect!' : stars === 2 ? 'Well done!' : 'Nice try!');
    $('#gbest').textContent = `Best: ${starText(bestStars(page))}`;
    res.hidden = false; onClose();
    [0, 2, 4].slice(0, stars).forEach((n, i) => window.setTimeout(() => { if (running === handle) tone(n + 3, 0.14); }, i * 140));
    $<HTMLButtonElement>('#gagain').focus({ preventScroll: true });
  }

  function start(): void {
    game?.destroy?.();
    ended = false; t = 0; parts = []; res.hidden = true; hudEl.textContent = '';
    fit(); game = def.make(api); last = 0;
  }

  function frame(now: number): void {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (!game) return;
    t += dt;
    if (!ended) game.update(dt);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt * 1.6; p.spin += dt * 6; }
    parts = parts.filter((p) => p.life > 0);
    cx!.setTransform(ratio, 0, 0, ratio, 0, 0);
    cx!.clearRect(0, 0, GW, GH);
    game.draw();
    for (const p of parts) {
      cx!.globalAlpha = Math.min(1, p.life * 1.5); cx!.fillStyle = p.c;
      cx!.save(); cx!.translate(p.x, p.y); cx!.rotate(p.spin); cx!.fillRect(-p.size / 2, -p.size / 2, p.size, p.size); cx!.restore();
    }
    cx!.globalAlpha = 1;
    if (t < 3.2 && !ended) { cx!.globalAlpha = Math.min(1, (3.2 - t) * 1.5); const hintSize = (() => { cx!.font = "700 18px Gluten, 'Comic Sans MS', cursive"; return Math.min(18, (18 * (GW - 30)) / Math.max(1, cx!.measureText(def.hint).width)); })();
      label(cx!, def.hint, GW / 2, GH - 22, hintSize); cx!.globalAlpha = 1; }
  }

  const pt = (e: PointerEvent): [number, number] => {
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * GW, ((e.clientY - r.top) / r.height) * GH];
  };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* fine */ } if (!ended) game?.down?.(...pt(e), e.pointerId); }, { signal: sig });
  cv.addEventListener('pointermove', (e) => { if (!ended) game?.move?.(...pt(e), e.pointerId); }, { signal: sig });
  const upFn = (e: PointerEvent): void => { if (!ended) game?.up?.(...pt(e), e.pointerId); };
  cv.addEventListener('pointerup', upFn, { signal: sig });
  cv.addEventListener('pointercancel', upFn, { signal: sig });
  cv.addEventListener('contextmenu', (e) => e.preventDefault(), { signal: sig });
  addEventListener('resize', fit, { signal: sig });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeGame(); }, { signal: sig });
  $('#gx').addEventListener('click', closeGame, { signal: sig });
  $('#gback').addEventListener('click', closeGame, { signal: sig });
  $('#gagain').addEventListener('click', () => { unlockAudio(); start(); }, { signal: sig });

  const handle = {
    stop(): void {
      cancelAnimationFrame(raf); ac.abort(); game?.destroy?.(); game = null; running = null;
      root.hidden = true; res.hidden = true; onClose();
    },
  };
  running = handle;
  start();
  raf = requestAnimationFrame(frame);
}
