import './style.css';
import { state } from './config';
import { store } from './storage';
import { pages } from './art/pages';
import { loadPage } from './engine/book';
import { startEyes } from './fx/eyes';
import { startAnim } from './fx/anim';
import { bindInput } from './ui/input';
import { bindControls } from './ui/controls';
import { layout } from './ui/view';
import { initReveal } from './fx/reveal';
import { bindGames } from './games';

state.inside = store.get('kolobok-inside') !== 'off';
state.soundOn = store.get('kolobok-sound') !== 'off';

bindControls();
initReveal();
bindInput();
bindGames();
layout();

const saved = Number.parseInt(store.get('kolobok-cur') ?? '0', 10);
state.cur = Number.isNaN(saved) || saved >= pages.length ? 0 : saved;
loadPage(state.cur, true);
startEyes();
startAnim();
void document.fonts?.ready.then(() => layout());
