import { $, W, H, state } from '../config';
import { pctx } from '../canvas';
import { pages } from '../art/pages';
import { store } from '../storage';
import { renderPage, surfaces, type Surface } from './layers';
import { finishAnim } from './fill';
import { clearUndo, pageKey, saveNow, cancelPendingSave } from './history';
import { resetView, stage } from '../ui/view';
import { onPageLoaded } from '../story/panel';
import { pageLoaded, refreshProgress } from './progress';

function restore(n: number, s: Surface): void {
  const saved = store.get(pageKey(n, s.id));
  if (!saved) return;
  const im = new Image();
  im.onload = () => {
    if (state.cur !== n || !surfaces.includes(s)) return;
    s.pctx.save(); s.pctx.setTransform(1, 0, 0, 1, 0, 0); s.pctx.drawImage(im, 0, 0); s.pctx.restore();
    refreshProgress();
  };
  im.src = saved;
}

/** Show page n: redraw its ink and characters, restore her saved colours, update the header and dots. */
export function loadPage(n: number, quiet = false): void {
  finishAnim();
  if (n !== state.cur) saveNow(); else cancelPendingSave();
  state.cur = n; store.set('kolobok-cur', String(n));
  renderPage(n);
  pctx.setTransform(1, 0, 0, 1, 0, 0); pctx.globalCompositeOperation = 'source-over';
  pctx.fillStyle = '#fff'; pctx.fillRect(0, 0, W, H);
  for (const s of surfaces) restore(n, s);
  clearUndo();
  $('#ptitle').textContent = pages[n].title;
  $('#pcap').textContent = pages[n].cap;
  $<HTMLButtonElement>('#prev').disabled = n === 0;
  $<HTMLButtonElement>('#next').disabled = n === pages.length - 1;
  document.querySelectorAll('#dots button').forEach((b, i) => b.classList.toggle('on', i === n));
  resetView();
  onPageLoaded(n);
  pageLoaded(n);
  if (!quiet) stage.animate([{ opacity: 0.2, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
}
