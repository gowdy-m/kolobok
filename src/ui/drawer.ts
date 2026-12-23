import { $ } from '../config';

const narrow = (): boolean => matchMedia('(max-width:699px)').matches;

/** Phones: the paint tools and the story slide in from the side instead of taking up the screen. */
export function bindDrawer(): void {
  const app = $('.app'), story = $('#story'), pal = $('#pal');
  const fabsw = $('#fabsw'), undo = $<HTMLButtonElement>('#undo'), fabundo = $<HTMLButtonElement>('#fabundo');

  const open = (mode: 'paint' | 'story'): void => {
    app.classList.remove('drawer-paint', 'drawer-story');
    app.classList.add(`drawer-${mode}`, 'drawer-open');
  };
  const close = (): void => {
    app.classList.remove('drawer-open');
    if (!story.hidden && narrow()) $('#storyclose').click();
  };

  $('#fabpaint').onclick = () => { if (app.classList.contains('drawer-open') && app.classList.contains('drawer-paint')) close(); else open('paint'); };
  $('#fabstory').onclick = () => { if (!story.hidden) close(); else $('#storybtn').click(); };
  $('#scrim').onclick = close;
  fabundo.onclick = () => undo.click();
  const syncUndo = (): void => { fabundo.disabled = undo.disabled; };
  new MutationObserver(syncUndo).observe(undo, { attributes: true }); syncUndo();

  // The story panel opens and closes itself; the drawer just follows it.
  new MutationObserver(() => {
    if (!narrow()) return;
    if (story.hidden) { if (app.classList.contains('drawer-story')) app.classList.remove('drawer-open'); }
    else open('story');
  }).observe(story, { attributes: true, attributeFilter: ['hidden'] });

  // The dock shows the colour in hand; picking one tucks the drawer away.
  const sync = (sw: HTMLElement): void => {
    fabsw.className = `sw fabsw${sw.classList.contains('rainbow') ? ' rainbow' : sw.classList.contains('glitter') ? ' glitter' : ''}`;
    fabsw.style.background = sw.style.background;
  };
  const first = pal.querySelector<HTMLElement>('.sw.on') ?? pal.querySelector<HTMLElement>('.sw');
  if (first) sync(first);
  pal.addEventListener('click', (e) => {
    const sw = (e.target as Element).closest<HTMLElement>('.sw'); if (!sw) return;
    sync(sw);
    if (narrow() && app.classList.contains('drawer-paint')) window.setTimeout(close, 180);
  });

  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  addEventListener('resize', () => { if (!narrow()) app.classList.remove('drawer-open', 'drawer-paint', 'drawer-story'); });
}

/** Hide the phone tools drawer so a full-screen overlay (mini-game) is not covered. */
export function closeDrawer(): void {
  document.querySelector('.app')?.classList.remove('drawer-open');
}
