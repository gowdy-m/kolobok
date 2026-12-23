import { describe, expect, it } from 'vitest';
import { isPageComplete, parseDoneList, THRESHOLD } from '../src/engine/done';
import { pageKey } from '../src/engine/pageKey';

describe('parseDoneList', () => {
  it('treats a missing value as no finished pages', () => {
    expect(parseDoneList(null)).toEqual([]);
  });

  it('keeps only numeric page indexes', () => {
    expect(parseDoneList('[0, 2, "3", null, 7]')).toEqual([0, 2, 7]);
  });

  it('returns an empty list for invalid JSON or a non-array payload', () => {
    expect(parseDoneList('{nope')).toEqual([]);
    expect(parseDoneList('{"0": true}')).toEqual([]);
  });
});

describe('page completion', () => {
  it('requires at least 75% of the fillable area', () => {
    expect(THRESHOLD).toBe(0.75);
    expect(isPageComplete(0.749)).toBe(false);
    expect(isPageComplete(0.75)).toBe(true);
    expect(isPageComplete(1)).toBe(true);
  });
});

describe('pageKey', () => {
  it('uses a short key for the page background and a suffixed key for sprites', () => {
    expect(pageKey(0)).toBe('kolobok-page-0');
    expect(pageKey(3, 'bg')).toBe('kolobok-page-3');
    expect(pageKey(3, 'kolobok')).toBe('kolobok-page-3-kolobok');
  });
});
