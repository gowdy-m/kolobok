import { $, state } from '../config';
import { store } from '../storage';
import { sprites } from '../engine/layers';
import { react } from '../fx/anim';
import { say } from '../fx/speech';
import { talk } from '../audio';
import { layout } from '../ui/view';
import { chapters, type Beat, type Choice, type Picks } from './story';

const KEY = 'kolobok-story';
interface Saved { picks: Picks; done: number[] }

function load(): Saved {
  try {
    const v = JSON.parse(store.get(KEY) ?? '{}') as Partial<Saved>;
    return { picks: v.picks ?? {}, done: Array.isArray(v.done) ? v.done : [] };
  } catch { return { picks: {}, done: [] }; }
}
const data = load();
const persist = (): void => store.set(KEY, JSON.stringify(data));

const NAMES: Record<string, string> = { narrator: 'Story', kolobok: 'Kolobok', hare: 'Hare', wolf: 'Wolf', bear: 'Bear', fox: 'Fox', grandma: 'Grandma', grandpa: 'Grandpa' };
const PITCH: Record<string, number> = { narrator: 1, kolobok: 1.35, hare: 1.7, wolf: 0.45, bear: 0.35, fox: 1.25, grandma: 1.1, grandpa: 0.6 };
const CHAR_PITCH: Record<string, number> = { kolobok: 620, hare: 760, wolf: 210, bear: 150, fox: 540 };

let page = -1, queue: Beat[] = [], idx = 0, choice: Choice | null = null, token = 0, openTimer = 0;
let readAloud = store.get('kolobok-read') === 'on';

const el = (): HTMLElement => $('#story');
const isOpen = (): boolean => !el().hidden;

function speak(who: string, text: string): void {
  if (!readAloud || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB'; u.pitch = Math.min(2, PITCH[who] ?? 1); u.rate = 0.95;
    const v = speechSynthesis.getVoices().find((x) => x.lang === 'en-GB');
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch { /* no voices */ }
}

function stopSpeech(): void { try { speechSynthesis.cancel(); } catch { /* nothing */ } }

function show(): void { if (el().hidden) { el().hidden = false; layout(); } }
function hide(): void {
  stopSpeech();
  if (!el().hidden) { el().hidden = true; layout(); }
}

function render(): void {
  const b = queue[idx], who = b.who ?? 'narrator';
  const text = typeof b.text === 'function' ? b.text(data.picks) : b.text;
  const label = $('#storywho'); label.textContent = NAMES[who] ?? who; label.dataset.who = who;
  $('#storytext').textContent = text;
  $('#storychoices').innerHTML = '';
  const next = $<HTMLButtonElement>('#storynext');
  const last = idx >= queue.length - 1;
  next.hidden = last && !!choice;
  next.textContent = last ? 'Done' : 'Next';
  const sp = sprites.find((s) => s.id === who);
  if (sp) {
    react(sp, who === 'kolobok' ? 'hop' : 'wiggle');
    talk(CHAR_PITCH[who] ?? 440, 3 + (text.length % 3));
    if (text.length <= 36) say(sp, text, 1800);
  }
  speak(who, text);
  if (last && choice) renderChoice(choice);
  else if (last && !choice) complete();
  layout();
}

function renderChoice(c: Choice): void {
  const box = $('#storychoices');
  const q = document.createElement('div'); q.className = 'storyq'; q.textContent = c.q; box.appendChild(q);
  for (const o of c.options) {
    const b = document.createElement('button'); b.className = 'storyopt'; b.textContent = o.label;
    b.onclick = () => {
      data.picks[c.key] = o.set; persist();
      queue = o.say; idx = 0; choice = null; render();
    };
    box.appendChild(b);
  }
}

function complete(): void {
  if (!data.done.includes(page)) { data.done.push(page); persist(); }
}

/** Open (or restart) the chapter for the current page. */
export function openStory(): void {
  const ch = chapters[state.cur]; if (!ch) return;
  page = state.cur; queue = ch.beats; idx = 0; choice = ch.choice ?? null;
  document.getElementById('fabstory')?.classList.remove('new');
  show(); render();
}

export function closeStory(): void { hide(); }

/** Called by loadPage: close the old chapter, and auto-open the new one the first time it is visited. */
export function onPageLoaded(n: number): void {
  const t = ++token;
  window.clearTimeout(openTimer);
  hide();
  document.querySelectorAll('#stage .bubble').forEach((b) => b.remove());
  const fab = document.getElementById('fabstory');
  fab?.classList.remove('new');
  if (data.done.includes(n) || !chapters[n]) return;
  // On phones a drawer popping open on every page is in the way, so the Story button just glows.
  if (matchMedia('(max-width:699px)').matches) { fab?.classList.add('new'); return; }
  openTimer = window.setTimeout(() => { if (t === token && state.cur === n) openStory(); }, 700);
}

function updateRead(): void {
  const b = $('#storyread');
  b.classList.toggle('on', readAloud); b.setAttribute('aria-pressed', String(readAloud));
  b.setAttribute('aria-label', readAloud ? 'Read aloud: on' : 'Read aloud: off');
}

export function bindStory(): void {
  updateRead();
  $('#storynext').onclick = () => {
    if (idx < queue.length - 1) { idx++; render(); } else closeStory();
  };
  $('#storyclose').onclick = closeStory;
  $('#storyread').onclick = () => {
    readAloud = !readAloud; store.set('kolobok-read', readAloud ? 'on' : 'off'); updateRead();
    if (readAloud) { const b = queue[idx]; if (b) speak(b.who ?? 'narrator', typeof b.text === 'function' ? b.text(data.picks) : b.text); } else stopSpeech();
  };
  $('#storybtn').onclick = () => { if (isOpen()) closeStory(); else openStory(); };
}
