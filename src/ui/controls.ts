import { $, COLORS, BRUSH_SIZES, H, W, state, type Tool } from '../config';
import { pages } from '../art/pages';
import { store } from '../storage';
import { finishAnim } from '../engine/fill';
import { composePage, resetSurface, surfaces } from '../engine/layers';
import { onUndoChange, popUndo, pushUndo, queueSave } from '../engine/history';
import { turnTo } from '../fx/pageTurn';
import { burst } from '../fx/particles';
import { tone, unlockAudio } from '../audio';
import { kit } from '../art/kit';
import { kolobok } from '../art/props';
import { layout, resetView, stage } from './view';
import { bindStory } from '../story/panel';

let toastEl: HTMLDivElement | null = null;
export function toast(msg: string): void {
  toastEl?.remove();
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
  document.body.appendChild(el); toastEl = el;
  window.setTimeout(() => { el.style.opacity = '0'; window.setTimeout(() => el.remove(), 300); }, 2200);
}

function buildPalette(): void {
  const pal = $('#pal');
  COLORS.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'sw' + (c === 'rainbow' ? ' rainbow' : c === 'glitter' ? ' glitter' : '') + (i === 0 ? ' on' : '');
    if (c.startsWith('#')) b.style.background = c;
    b.setAttribute('aria-label', c === '#FFFFFF' ? 'White (eraser)' : c);
    b.onclick = () => {
      state.color = c; state.colorIdx = i;
      pal.querySelectorAll('.sw').forEach((s) => s.classList.remove('on'));
      b.classList.add('on'); tone(i, 0.08);
    };
    pal.appendChild(b);
  });
}

function renderOpts(): void {
  const opts = $('#opts'); opts.innerHTML = '';
  if (state.tool !== 'brush') {
    const s = document.createElement('span'); s.className = 'hint';
    s.textContent = state.tool === 'fill' ? 'Tap to fill' : 'Tap a character';
    opts.appendChild(s); return;
  }
  BRUSH_SIZES.forEach((_, i) => {
    const b = document.createElement('button'); b.className = 'size' + (i === state.sizeI ? ' on' : '');
    b.setAttribute('aria-label', `${['Small', 'Medium', 'Large'][i]} brush`);
    const d = [6, 11, 18][i]; b.innerHTML = `<i style="width:${d}px;height:${d}px"></i>`;
    b.onclick = () => { state.sizeI = i; renderOpts(); tone(i + 2, 0.08); };
    opts.appendChild(b);
  });
  const c = document.createElement('button'); c.className = 'chip' + (state.inside ? ' on' : '');
  c.textContent = state.inside ? 'Stay in lines' : 'Free paint';
  c.onclick = () => { state.inside = !state.inside; store.set('kolobok-inside', state.inside ? 'on' : 'off'); renderOpts(); };
  opts.appendChild(c);
}

function setTool(t: Tool): void {
  state.tool = t;
  $('#tFill').classList.toggle('on', t === 'fill'); $('#tBrush').classList.toggle('on', t === 'brush'); $('#tPlay').classList.toggle('on', t === 'play');
  renderOpts();
}

function updateSound(): void {
  $('#sndlbl').textContent = state.soundOn ? 'Sound on' : 'Sound off';
  ($('#sndwave') as unknown as SVGElement).style.opacity = state.soundOn ? '1' : '0';
}

async function exportPicture(): Promise<void> {
  finishAnim();
  try { await document.fonts.ready; } catch { /* fine */ }
  const band = 120, c = document.createElement('canvas'); c.width = W; c.height = H + band;
  const x = c.getContext('2d')!;
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H + band);
  composePage(x, 1, false);
  x.fillStyle = '#13221c'; x.fillRect(0, H, W, band);
  x.textBaseline = 'middle';
  x.fillStyle = '#f2b947'; x.font = "700 44px Gluten, 'Comic Sans MS', cursive"; x.textAlign = 'left';
  x.fillText(pages[state.cur].title, 40, H + band / 2 + 2);
  x.fillStyle = '#f7f0e3'; x.font = '700 28px Nunito, system-ui, sans-serif'; x.textAlign = 'right';
  x.fillText('coloured by Oksi  ♥  for her, from Foxik', W - 40, H + band / 2 + 2);
  $<HTMLImageElement>('#shot').src = c.toDataURL('image/png');
  $('#shotbox').hidden = false; tone(5, 0.15); tone(7, 0.1);
}

/** The rolling, already-coloured Kolobok on the welcome screen. */
function drawSplashKolobok(): void {
  const c = $<HTMLCanvasElement>('#roller'), x = c.getContext('2d')!;
  const gr = x.createRadialGradient(120, 110, 20, 150, 150, 140);
  gr.addColorStop(0, '#ffd97a'); gr.addColorStop(0.7, '#e39b3b'); gr.addColorStop(1, '#b96a25');
  x.fillStyle = gr; x.beginPath(); x.arc(150, 150, 128, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#f28b82'; x.globalAlpha = 0.6; x.beginPath(); x.arc(76, 178, 18, 0, Math.PI * 2); x.arc(224, 178, 18, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
  x.save(); x.translate(150, 150); x.scale(128 / 195, 128 / 195); x.translate(-400, -530);
  x.strokeStyle = '#1d1a17'; x.lineJoin = 'round'; x.lineCap = 'round';
  const g = kit(x);
  g.S = (p, w) => { x.lineWidth = (w || 6) * 1.3; x.stroke(p); };
  g.L = (p, w) => { x.lineWidth = (w || 6) * 1.3; x.stroke(p); };
  x.fillStyle = '#fff'; x.beginPath(); x.ellipse(336, 507, 31, 39, 0, 0, Math.PI * 2); x.ellipse(464, 507, 31, 39, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#8a3a2a'; x.beginPath(); x.moveTo(342, 581); x.quadraticCurveTo(400, 651, 458, 581); x.closePath(); x.fill();
  kolobok(g, 400, 530, 195, 'happy');
  x.restore();
}

export function bindControls(): void {
  bindStory();
  buildPalette(); renderOpts(); updateSound(); drawSplashKolobok();

  const dots = $('#dots');
  pages.forEach((_, i) => {
    const b = document.createElement('button'); b.setAttribute('aria-label', `Page ${i + 1}`);
    b.onclick = () => { unlockAudio(); turnTo(i); }; dots.appendChild(b);
  });
  $('#prev').onclick = () => { unlockAudio(); turnTo(state.cur - 1); };
  $('#next').onclick = () => { unlockAudio(); turnTo(state.cur + 1); };
  $('#tFill').onclick = () => setTool('fill');
  $('#tBrush').onclick = () => setTool('brush');
  $('#tPlay').onclick = () => setTool('play');

  const undo = $<HTMLButtonElement>('#undo');
  onUndoChange((can) => { undo.disabled = !can; });
  undo.onclick = () => { finishAnim(); if (popUndo()) { tone(0, 0.12, 180); queueSave(); } };

  let armed = 0;
  $('#clear').onclick = () => {
    const btn = $('#clear'), lbl = $('#clearlbl');
    if (!armed) {
      btn.classList.add('warn'); lbl.textContent = 'Tap again';
      armed = window.setTimeout(() => { armed = 0; btn.classList.remove('warn'); lbl.textContent = 'Clear'; }, 2200);
      return;
    }
    window.clearTimeout(armed); armed = 0; btn.classList.remove('warn'); lbl.textContent = 'Clear';
    finishAnim(); pushUndo(...surfaces); surfaces.forEach(resetSurface); queueSave();
    toast('Fresh page. Undo brings it back.');
  };

  $('#snd').onclick = () => { state.soundOn = !state.soundOn; store.set('kolobok-sound', state.soundOn ? 'on' : 'off'); unlockAudio(); updateSound(); tone(4, 0.12); };
  $('#save').onclick = () => { void exportPicture(); };
  $('#shotclose').onclick = () => { $('#shotbox').hidden = true; };
  $('#fit').onclick = () => { stage.animate([{ transform: stage.style.transform }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); resetView(); };

  $('#go').onclick = () => {
    unlockAudio(); store.set('kolobok-seen', '1');
    $('#splash').hidden = true;
    [0, 2, 4, 7].forEach((n, i) => window.setTimeout(() => tone(n, 0.14), i * 90));
    burst(W / 2, H * 0.42, 34, true);
  };
  if (store.get('kolobok-seen')) $('#splash').hidden = true;

  addEventListener('resize', () => { layout(); resetView(); });
}
