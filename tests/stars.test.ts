import { describe, expect, it } from 'vitest';
import { clampStars, parseStarMap, starText } from '../src/games/stars';

describe('starText', () => {
  it('renders nothing until a game has been played', () => {
    expect(starText(0)).toBe('');
  });

  it('pads the score out to three stars', () => {
    expect(starText(1)).toBe('★☆☆');
    expect(starText(2)).toBe('★★☆');
    expect(starText(3)).toBe('★★★');
  });
});

describe('clampStars', () => {
  it('always awards between one and three stars', () => {
    expect(clampStars(0)).toBe(1);
    expect(clampStars(1.4)).toBe(1);
    expect(clampStars(2.6)).toBe(3);
    expect(clampStars(9)).toBe(3);
  });
});

describe('parseStarMap', () => {
  it('reads a stored best-score object', () => {
    expect(parseStarMap('{"1":3,"4":2}')).toEqual({ 1: 3, 4: 2 });
  });

  it('falls back to an empty map for missing or invalid JSON', () => {
    expect(parseStarMap(null)).toEqual({});
    expect(parseStarMap('not-json')).toEqual({});
    expect(parseStarMap('null')).toEqual({});
  });
});
