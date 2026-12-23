import { describe, expect, it } from 'vitest';
import { REST, hopAt, castFor } from '../src/art/cast';

describe('hopAt', () => {
  it('starts crouched, peaks in the air, and lands back near rest height', () => {
    const crouch = hopAt(0.1, 40);
    const air = hopAt(0.5, 40);
    const land = hopAt(0.99, 40);

    expect(crouch.sy ?? 1).toBeLessThan(1);
    expect(air.dy ?? 0).toBeLessThan(-20);
    expect(Math.abs(land.dy ?? 0)).toBeLessThan(8);
  });
});

describe('castFor', () => {
  it('shares one cast across numbered copies of the same sprite', () => {
    expect(castFor('cloud2')).toBe(castFor('cloud'));
    expect(castFor('bee3').lines).toEqual(['Bzzz!']);
  });

  it('falls back to a still pose for unknown ids', () => {
    expect(castFor('unknown-prop').idle(0, 0)).toEqual({});
    expect(REST.a).toBe(1);
  });
});
