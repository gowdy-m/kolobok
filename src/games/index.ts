import { $, state } from '../config';
import { closeDrawer } from '../ui/drawer';
import { bestStars, closeGame, openGame, starText, type GameDef } from './engine';
import { crumbsGame } from './crumbs';
import { rollGame } from './roll';
import { hareGame } from './hare';
import { wolfGame } from './wolf';
import { beesGame } from './bees';
import { teaGame } from './tea';
import { hatGame } from './hat';

/** One mini-game per page (the cover has none). */
export const games: Record<number, GameDef> = {
  1: crumbsGame, 2: rollGame, 3: hareGame, 4: wolfGame, 5: beesGame, 6: teaGame, 7: hatGame,
};

function refresh(): void {
  const btn = $<HTMLButtonElement>('#gbtn'), def = games[state.cur];
  btn.hidden = !def;
  $('#gbtnstars').textContent = starText(bestStars(state.cur));
  if (def) btn.setAttribute('aria-label', `Play mini-game: ${def.title}`);
}

export function bindGames(): void {
  const btn = $<HTMLButtonElement>('#gbtn');
  btn.onclick = () => {
    const def = games[state.cur]; if (!def || state.turning) return;
    closeDrawer();
    openGame(state.cur, def, refresh);
  };
  // The page title changes whenever a page is shown: keep the button in step with it.
  new MutationObserver(() => { closeGame(); refresh(); }).observe($('#ptitle'), { childList: true, characterData: true, subtree: true });
  refresh();
}
