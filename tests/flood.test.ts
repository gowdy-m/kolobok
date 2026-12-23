import { describe, expect, it } from 'vitest';
import { W, H } from '../src/sizes';
import { findSeed, region } from '../src/engine/flood';

const idx = (x: number, y: number): number => y * W + x;

function blankWall(): Uint8Array {
  return new Uint8Array(W * H);
}

/** Axis-aligned ink rectangle, inclusive of the border pixels. */
function box(wall: Uint8Array, x0: number, y0: number, x1: number, y1: number): void {
  for (let x = x0; x <= x1; x++) { wall[idx(x, y0)] = 1; wall[idx(x, y1)] = 1; }
  for (let y = y0; y <= y1; y++) { wall[idx(x0, y)] = 1; wall[idx(x1, y)] = 1; }
}

describe('findSeed', () => {
  it('returns the tap when it already sits on paper', () => {
    const wall = blankWall();
    expect(findSeed(40, 50, wall)).toEqual([40, 50]);
  });

  it('walks off ink onto nearby paper', () => {
    const wall = blankWall();
    wall[idx(40, 50)] = 1;
    const seed = findSeed(40, 50, wall);
    expect(seed).not.toBeNull();
    expect(wall[idx(seed![0], seed![1])]).toBe(0);
    expect(Math.abs(seed![0] - 40)).toBeLessThanOrEqual(1);
    expect(Math.abs(seed![1] - 50)).toBeLessThanOrEqual(1);
  });

  it('gives up when every nearby pixel is ink', () => {
    const wall = blankWall();
    for (let y = 30; y <= 70; y++) for (let x = 20; x <= 60; x++) wall[idx(x, y)] = 1;
    expect(findSeed(40, 50, wall)).toBeNull();
  });
});

describe('region', () => {
  it('fills the interior of a closed ink box and grows under the border', () => {
    const wall = blankWall();
    box(wall, 20, 20, 40, 40);
    const r = region(30, 30, wall);

    expect(r.m[idx(30, 30)]).toBe(1);
    expect(r.m[idx(21, 21)]).toBe(1);
    expect(r.m[idx(20, 30)]).toBe(1); // grown onto the ink wall
    expect(r.m[idx(10, 10)]).toBe(0);
    expect(r.count).toBe(19 * 19); // interior paper pixels, before the 3px grow
    expect(r.bb.x0).toBeLessThanOrEqual(20);
    expect(r.bb.x1).toBeGreaterThanOrEqual(40);
  });

  it('does not leak through a closed wall into the rest of the page', () => {
    const wall = blankWall();
    box(wall, 100, 100, 120, 120);
    const r = region(110, 110, wall);
    expect(r.m[idx(90, 90)]).toBe(0);
    expect(r.m[idx(200, 200)]).toBe(0);
  });

  it('returns an empty fill when the seed itself is ink', () => {
    const wall = blankWall();
    wall[idx(15, 15)] = 1;
    const r = region(15, 15, wall);
    expect(r.count).toBe(0);
    expect(r.m[idx(15, 15)]).toBe(0);
  });
});
