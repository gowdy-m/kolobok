import './style.css';
import { state } from './config';
import { store } from './storage';
import { pages } from './art/pages';
import { loadPage } from './engine/book';
import { startEyes } from './fx/eyes';
import { startAnim } from './fx/anim';
import { bindInput } from './ui/input';
import { bindControls } from './ui/controls';
import { layout, watchLayout } from './ui/view';
import { initReveal } from './fx/reveal';
import { bindGames } from './games';
import { bindDrawer } from './ui/drawer';

state.inside = store.get('kolobok-inside') !== 'off';
state.soundOn = store.get('kolobok-sound') !== 'off';

const app = document.querySelector('.app');
const tog = document.querySelector<HTMLButtonElement>('#sidetog');
const setSide = (open: boolean) => { app?.classList.toggle('side-closed', !open); tog?.setAttribute('aria-expanded', String(open)); store.set('kolobok-side', open ? 'open' : 'closed'); };
if (store.get('kolobok-side') === 'closed') setSide(false);
tog?.addEventListener('click', () => setSide(app?.classList.contains('side-closed') ?? false));

bindControls();
bindDrawer();
initReveal();
bindInput();
bindGames();
layout();
watchLayout();

const saved = Number.parseInt(store.get('kolobok-cur') ?? '0', 10);
state.cur = Number.isNaN(saved) || saved >= pages.length ? 0 : saved;
loadPage(state.cur, true);
startEyes();
startAnim();
void document.fonts?.ready.then(() => layout());
