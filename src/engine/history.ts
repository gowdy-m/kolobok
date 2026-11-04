import { W, H, state } from '../config';
import { paint, pctx } from '../canvas';
import { store } from '../storage';

const MAX_UNDO = 8;
let stack: ImageData[] = [];
let listener: (canUndo: boolean) => void = () => {};
let saveTimer = 0;

export const onUndoChange = (fn: (canUndo: boolean) => void) => { listener = fn; };
export const pageKey = (n: number) => `kolobok-page-${n}`;

export function pushUndo(): void {
  stack.push(pctx.getImageData(0, 0, W, H));
  if (stack.length > MAX_UNDO) stack.shift();
  listener(true);
}
/** Restore the last snapshot. Returns false when there is nothing to undo. */
export function popUndo(): boolean {
  const s = stack.pop();
  if (s) pctx.putImageData(s, 0, 0);
  listener(stack.length > 0);
  return !!s;
}
export function clearUndo(): void { stack = []; listener(false); }

/** Debounced save of the current page's paint layer. */
export function queueSave(): void {
  window.clearTimeout(saveTimer);
  const n = state.cur;
  saveTimer = window.setTimeout(() => store.set(pageKey(n), paint.toDataURL('image/png')), 600);
}
export function saveNow(): void {
  window.clearTimeout(saveTimer);
  store.set(pageKey(state.cur), paint.toDataURL('image/png'));
}
export function cancelPendingSave(): void { window.clearTimeout(saveTimer); }
