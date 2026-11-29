import { describe, expect, it } from 'vitest';

import {
  binomialPmf,
  chanceRange,
  gravityTable,
  julianDayOf,
  MS_PEAK,
  planetDistance,
  seasonOf,
  simulateGuesses,
} from '../src';

describe('chance', () => {
  it('pmf sums to 1', () => {
    const s = binomialPmf(116, 1 / 3).reduce((a, b) => a + b, 0);
    expect(s).toBeCloseTo(1, 9);
  });
  it('95% range for 116 one-in-three guesses is about 29–48', () => {
    const [lo, hi] = chanceRange(116, 1 / 3);
    expect(lo).toBeGreaterThanOrEqual(27);
    expect(lo).toBeLessThanOrEqual(30);
    expect(hi).toBeGreaterThanOrEqual(46);
    expect(hi).toBeLessThanOrEqual(49);
  });
  it('simulation uses the rng', () => {
    expect(simulateGuesses(10, 0.5, () => 0.1)).toBe(10);
    expect(simulateGuesses(10, 0.5, () => 0.9)).toBe(0);
  });
});

describe('gravity', () => {
  const rows = gravityTable(julianDayOf(2026, 11, 29), 0.5);
  const get = (id: string) => rows.find((r) => r.id === id)!;
  it('Mars pulls less than the doctor', () => {
    expect(get('doctor').pull).toBeGreaterThan(get('mars').pull);
  });
  it('the doctor wins the tidal comparison against every planet and the Moon', () => {
    for (const id of ['moon', 'venus', 'mars', 'jupiter', 'saturn'])
      expect(get('doctor').tidal).toBeGreaterThan(get(id).tidal * 1e5);
  });
  it('Mars at the 2018 opposition was about 0.385 AU away', () => {
    expect(planetDistance('mars', julianDayOf(2018, 7, 27))).toBeCloseTo(0.385, 2);
  });
});

describe('seasons', () => {
  it('flips between hemispheres', () => {
    expect(seasonOf(5, 'north')).toBe('spring');
    expect(seasonOf(5, 'south')).toBe('autumn');
    expect(seasonOf(11, 'south')).toBe('spring');
    expect(seasonOf(1, 'north')).toBe('winter');
    expect(seasonOf(1, 'south')).toBe('summer');
  });
  it('MS peaks fall around late spring in both hemispheres', () => {
    for (const m of MS_PEAK.north) expect(seasonOf(m, 'north')).toBe('spring');
    for (const m of MS_PEAK.south) expect(seasonOf(m, 'south')).not.toBe('autumn');
  });
});
