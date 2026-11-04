import { state, type Tool } from '../config';
import { toCanvas } from '../canvas';
import { pages } from '../art/pages';
import { doFill } from '../engine/fill';
import { pick } from '../engine/layers';
import { beginStroke, strokeTo, endStroke, cancelStroke, isStroking } from '../engine/brush';
import { lookAt } from '../fx/eyes';
import { nudgeParallax, poke } from '../fx/anim';
import { burst } from '../fx/particles';
import { turnTo } from '../fx/pageTurn';
import { tone, unlockAudio } from '../audio';
import { applyView, stage, view, vp } from './view';

interface Pt { x: number; y: number }
interface Action { tool: Tool; sx: number; sy: number; px: number; py: number; moved: boolean; t0: number; tilt: number }
interface Gesture { d0: number; s0: number; base: Pt; lx: number; ly: number }

const pts = new Map<number, Pt>();
let gest: Gesture | null = null;
let act: Action | null = null;

function two(): [Pt, Pt] { const [a, b] = [...pts.values()]; return [a, b]; }

function startGesture(): void {
  const [a, b] = two();
  const r = vp.getBoundingClientRect();
  const base = { x: r.left + stage.offsetLeft, y: r.top + stage.offsetTop };
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  gest = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, s0: view.s, base, lx: (mid.x - base.x - view.tx) / view.s, ly: (mid.y - base.y - view.ty) / view.s };
}
function moveGesture(g: Gesture): void {
  const [a, b] = two();
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  view.s = Math.max(1, Math.min(6, (g.s0 * Math.hypot(a.x - b.x, a.y - b.y)) / g.d0));
  view.tx = mid.x - g.base.x - view.s * g.lx; view.ty = mid.y - g.base.y - view.s * g.ly;
  if (view.s === 1) { view.tx = 0; view.ty = 0; }
  applyView();
}

/** Sideways drag while not zoomed: the page tilts under her finger like a page being lifted. */
function dragTilt(a: Action, x: number, y: number): void {
  const dx = x - a.sx, dy = y - a.sy;
  if (Math.abs(dx) <= Math.abs(dy) * 1.3) return;
  const canGo = dx < 0 ? state.cur < pages.length - 1 : state.cur > 0;
  a.tilt = Math.max(-28, Math.min(28, dx / (canGo ? 7 : 22)));
  stage.style.transformOrigin = dx < 0 ? 'left center' : 'right center';
  stage.style.transform = `rotateY(${a.tilt}deg)`;
}

function releaseSwipe(a: Action, e: PointerEvent): void {
  const dx = e.clientX - a.sx, dy = e.clientY - a.sy, fast = performance.now() - a.t0 < 350;
  const origin = dx < 0 ? 'left center' : 'right center';
  stage.style.transformOrigin = ''; applyView();
  const isSwipe = Math.abs(dx) > Math.abs(dy) * 1.3 && (Math.abs(dx) > 90 || (fast && Math.abs(dx) > 40));
  if (isSwipe && e.type === 'pointerup') turnTo(state.cur + (dx < 0 ? 1 : -1), a.tilt);
  else if (a.tilt) stage.animate([{ transform: `rotateY(${a.tilt}deg)`, transformOrigin: origin }, { transform: 'none', transformOrigin: origin }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)' });
}

export function bindInput(): void {
  vp.addEventListener('pointerdown', (e) => {
    unlockAudio();
    try { vp.setPointerCapture(e.pointerId); } catch { /* ok */ }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    lookAt(e.clientX, e.clientY); nudgeParallax(e.clientX, e.clientY);
    if (pts.size === 2) { if (isStroking()) cancelStroke(); act = null; startGesture(); return; }
    if (pts.size > 1 || state.turning) return;
    act = { tool: state.tool, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, moved: false, t0: performance.now(), tilt: 0 };
    if (state.tool === 'brush') { const [x, y] = toCanvas(e.clientX, e.clientY); beginStroke(x, y); }
  });

  vp.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    lookAt(e.clientX, e.clientY); nudgeParallax(e.clientX, e.clientY);
    if (gest && pts.size >= 2) { moveGesture(gest); return; }
    if (!act) return;
    if (Math.hypot(e.clientX - act.sx, e.clientY - act.sy) > 10) act.moved = true;
    if (act.tool === 'brush') {
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      for (const ev of evs.length ? evs : [e]) { const [x, y] = toCanvas(ev.clientX, ev.clientY); strokeTo(x, y); }
    } else if (act.moved && view.s > 1) {
      view.tx += e.clientX - act.px; view.ty += e.clientY - act.py; applyView();
    } else if (act.moved && !state.turning) {
      dragTilt(act, e.clientX, e.clientY);
    }
    act.px = e.clientX; act.py = e.clientY;
  });

  const up = (e: PointerEvent) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (gest) { if (pts.size < 2) gest = null; act = null; return; }
    const a = act; act = null;
    if (!a) return;
    if (a.tool === 'brush') { endStroke(); return; }
    if (!a.moved && e.type === 'pointerup') {
      const [x, y] = toCanvas(e.clientX, e.clientY);
      if (a.tool === 'play') {
        const hit = pick(x, y);
        if (hit.sprite) poke(hit.sprite, 'talk'); else { burst(x, y, 10, false); tone(3, 0.08); }
      } else { const sp = doFill(x, y); if (sp) poke(sp, 'colour'); }
    }
    else if (a.moved && view.s <= 1.05) releaseSwipe(a, e);
  };
  vp.addEventListener('pointerup', up);
  vp.addEventListener('pointercancel', up);
  // Keep Safari from zooming the whole page on pinch / double-tap.
  vp.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
}
