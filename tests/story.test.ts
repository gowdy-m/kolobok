import { describe, expect, it } from 'vitest';
import { pages } from '../src/art/pages';
import { chapters } from '../src/story/story';
import { beatText } from '../src/story/text';

describe('story chapters', () => {
  it('has one chapter for every colouring page', () => {
    expect(chapters).toHaveLength(pages.length);
    expect(pages).toHaveLength(8);
  });

  it('gives every choice a unique key and two labelled options', () => {
    const keys = chapters.flatMap((ch) => (ch.choice ? [ch.choice.key] : []));
    expect(new Set(keys).size).toBe(keys.length);
    for (const ch of chapters) {
      if (!ch.choice) continue;
      expect(ch.choice.options).toHaveLength(2);
      for (const opt of ch.choice.options) {
        expect(opt.label.length).toBeGreaterThan(0);
        expect(opt.set.length).toBeGreaterThan(0);
        expect(opt.say.length).toBeGreaterThan(0);
      }
    }
  });

  it('changes the bonus-page narration from the fox choice', () => {
    const bonus = chapters[7].beats[0];
    expect(beatText(bonus, { fox: 'home' })).toMatch(/back home/i);
    expect(beatText(bonus, { fox: 'tea' })).toMatch(/biscuits/i);
    expect(beatText(bonus, {})).toMatch(/very good bun/i);
  });

  it('changes the hare scene from the route choice', () => {
    const hare = chapters[3].beats[0];
    expect(beatText(hare, { route: 'forest' })).toMatch(/pine wood/i);
    expect(beatText(hare, { route: 'meadow' })).toMatch(/meadow/i);
  });
});
