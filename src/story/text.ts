import type { Beat, Picks } from './story';

/** Resolve a story beat to the string shown on this play-through. */
export function beatText(beat: Beat, picks: Picks): string {
  return typeof beat.text === 'function' ? beat.text(picks) : beat.text;
}
