import { W, reduceMotion } from '../config';
import { stageEl } from '../canvas';
import type { Sprite } from '../engine/layers';

/** A comic-book speech bubble above a sprite. Replaces whatever it said before. */
export function say(s: Sprite, text: string, ms = 2400): void {
  s.bubble?.remove();
  const el = document.createElement('div'); el.className = 'bubble'; el.textContent = text;
  stageEl.appendChild(el); s.bubble = el;
  const k = stageEl.offsetWidth / W, sw = stageEl.offsetWidth, sh = stageEl.offsetHeight;
  const cx = (s.ox + s.bw / 2 + s.pose.dx) * k, top = (s.oy + s.pose.dy) * k;
  const bw = el.offsetWidth, bh = el.offsetHeight;
  const left = Math.max(8, Math.min(sw - bw - 8, cx - bw / 2));
  // Above the sprite when there is room, otherwise tucked just inside the top of its body.
  const y = Math.max(8, Math.min(sh - bh - 14, top - bh - 12));
  el.style.left = `${left}px`; el.style.top = `${y}px`;
  el.style.setProperty('--tail', `${Math.max(14, Math.min(bw - 14, cx - left))}px`);
  window.setTimeout(() => {
    if (s.bubble !== el) return;
    el.classList.add('out'); window.setTimeout(() => { el.remove(); if (s.bubble === el) s.bubble = null; }, reduceMotion ? 0 : 320);
  }, ms);
}
