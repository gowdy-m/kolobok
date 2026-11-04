import { $, W, H, state } from '../config';
import { pctx } from '../canvas';
import { pages } from '../art/pages';
import { store } from '../storage';
import { renderLines } from './lineart';
import { finishAnim } from './fill';
import { clearUndo, pageKey, saveNow, cancelPendingSave } from './history';
import { resetView, stage } from '../ui/view';

/** Show page n: redraw its ink, restore her saved colours, update the header and dots. */
export function loadPage(n: number, quiet = false): void {
  finishAnim();
  if (n !== state.cur) saveNow(); else cancelPendingSave();
  state.cur = n; store.set('kolobok-cur', String(n));
  renderLines(n);
  pctx.setTransform(1, 0, 0, 1, 0, 0); pctx.globalCompositeOperation = 'source-over';
  pctx.fillStyle = '#fff'; pctx.fillRect(0, 0, W, H);
  const saved = store.get(pageKey(n));
  if (saved) { const im = new Image(); im.onload = () => { if (state.cur === n) pctx.drawImage(im, 0, 0); }; im.src = saved; }
  clearUndo();
  $('#ptitle').textContent = pages[n].title;
  $('#pcap').textContent = pages[n].cap;
  $<HTMLButtonElement>('#prev').disabled = n === 0;
  $<HTMLButtonElement>('#next').disabled = n === pages.length - 1;
  document.querySelectorAll('#dots button').forEach((b, i) => b.classList.toggle('on', i === n));
  resetView();
  if (!quiet) stage.animate([{ opacity: 0.2, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
}
