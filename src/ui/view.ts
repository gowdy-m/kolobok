import { $, W, H } from '../config';

export const vp = $('#vp');
export const stage = $('#stage');
export const view = { s: 1, tx: 0, ty: 0 };

/** Fit the paper into the space between header and tray, keeping its 4:5 shape. */
export function layout(): void {
  const r = vp.getBoundingClientRect();
  const w = Math.min(r.width - 4, ((r.height - 4) * W) / H);
  stage.style.width = `${w}px`; stage.style.height = `${(w * H) / W}px`;
}
export function applyView(): void {
  stage.style.transform = `translate(${view.tx}px,${view.ty}px) scale(${view.s})`;
  $('#fit').hidden = view.s < 1.05;
}
export function resetView(): void { view.s = 1; view.tx = 0; view.ty = 0; applyView(); }

/** Keep the paper filling its space as panels slide in and out. */
export function watchLayout(): void {
  if (typeof ResizeObserver === 'undefined') return;
  new ResizeObserver(() => layout()).observe(vp);
}
