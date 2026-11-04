import { W, H, state, reduceMotion } from '../config';
import { paint, lines, eyesC } from '../canvas';
import { pages } from '../art/pages';
import { loadPage } from '../engine/book';
import { finishAnim } from '../engine/fill';
import { resetView, stage, vp } from '../ui/view';
import { swoosh, tone } from '../audio';

/**
 * Flip to page n like a book. A snapshot of the old page becomes a "leaf" that rotates away in 3D
 * around the spine while the new page is already underneath. fromAngle continues a finger drag.
 */
export function turnTo(n: number, fromAngle = 0): void {
  if (state.turning || n < 0 || n >= pages.length || n === state.cur) return;
  const dir = n > state.cur ? 1 : -1;
  state.turning = true;
  finishAnim(); resetView();

  const snap = document.createElement('canvas'); snap.width = W / 2; snap.height = H / 2;
  const sx = snap.getContext('2d')!;
  sx.drawImage(paint, 0, 0, W / 2, H / 2); sx.drawImage(lines, 0, 0, W / 2, H / 2); sx.drawImage(eyesC, 0, 0, W / 2, H / 2);
  const leaf = document.createElement('div'); leaf.className = 'leaf';
  const shade = document.createElement('i');
  shade.style.background = `linear-gradient(${dir > 0 ? 90 : 270}deg, rgba(255,255,255,0) 0%, rgba(30,20,10,.45) 100%)`;
  leaf.append(snap, shade);
  Object.assign(leaf.style, {
    left: `${stage.offsetLeft}px`, top: `${stage.offsetTop}px`,
    width: `${stage.offsetWidth}px`, height: `${stage.offsetHeight}px`,
    transformOrigin: dir > 0 ? 'left center' : 'right center',
  });
  vp.appendChild(leaf);

  loadPage(n, true);
  swoosh(); tone(dir > 0 ? 4 : 2, 0.07);

  const dur = reduceMotion ? 1 : 620;
  let done = false;
  const finish = () => { if (done) return; done = true; leaf.remove(); state.turning = false; };
  leaf.animate([{ transform: `rotateY(${fromAngle}deg)` }, { transform: `rotateY(${dir > 0 ? -120 : 120}deg)` }],
    { duration: dur, easing: 'cubic-bezier(.45,.05,.35,1)' }).onfinish = finish;
  shade.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: 'ease-in' });
  stage.animate([{ filter: 'brightness(.82)' }, { filter: 'brightness(1)' }], { duration: dur, easing: 'ease-out' });
  window.setTimeout(finish, dur + 200);
}
