import { state } from '../config';
import { store } from '../storage';
import { checkProgress } from './progress';
import { bg, surfaces, type Surface } from './layers';

const MAX_UNDO = 8;
interface Snap { s: Surface; data: ImageData }
let stack: Snap[][] = [];
let listener: (canUndo: boolean) => void = () => {};
let saveTimer = 0;

export const onUndoChange = (fn: (canUndo: boolean) => void) => { listener = fn; };
export const pageKey = (n: number, id = 'bg') => (id === 'bg' ? `kolobok-page-${n}` : `kolobok-page-${n}-${id}`);

const snap = (s: Surface): Snap => ({ s, data: s.pctx.getImageData(0, 0, s.paint.width, s.paint.height) });

/** Remember how one surface (default: the page) looks, so it can be undone. Pass several to undo them together. */
export function pushUndo(...which: Surface[]): void {
  stack.push((which.length ? which : [bg]).map(snap));
  if (stack.length > MAX_UNDO) stack.shift();
  listener(true);
}
/** Restore the last snapshot. Returns false when there is nothing to undo. */
export function popUndo(): boolean {
  const group = stack.pop();
  if (group) for (const { s, data } of group) { if (surfaces.includes(s)) s.pctx.putImageData(data, 0, 0); }
  listener(stack.length > 0);
  return !!group;
}
export function clearUndo(): void { stack = []; listener(false); }

function saveAll(n: number): void {
  for (const s of surfaces) store.set(pageKey(n, s.id), s.paint.toDataURL('image/png'));
}
/** Debounced save of the current page's colour layers. */
export function queueSave(): void {
  checkProgress();
  window.clearTimeout(saveTimer);
  const n = state.cur;
  saveTimer = window.setTimeout(() => { if (n === state.cur) saveAll(n); }, 600);
}
export function saveNow(): void { window.clearTimeout(saveTimer); saveAll(state.cur); }
export function cancelPendingSave(): void { window.clearTimeout(saveTimer); }
