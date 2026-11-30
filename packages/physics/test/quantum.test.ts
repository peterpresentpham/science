import { describe, expect, it } from 'vitest';

import {
  boxDensity,
  boxEnergy,
  boxWavelength,
  BUILD_QUARKS,
  combineQuarks,
  fringeSpacing,
  HADRONS,
  sampleHit,
  SCREEN_HALF_MM,
  SLIT_DEFAULT,
  slitPattern,
  tunnelProbability,
} from '../src';

describe('double slit', () => {
  it('puts bright fringes λL/d apart and dark ones halfway between', () => {
    const gap = fringeSpacing(SLIT_DEFAULT);
    expect(gap).toBeCloseTo(5.5);
    expect(slitPattern(SLIT_DEFAULT, 'both', 0)).toBe(1);
    expect(slitPattern(SLIT_DEFAULT, 'both', gap / 2)).toBeCloseTo(0);
    expect(slitPattern(SLIT_DEFAULT, 'watched', gap / 2)).toBeGreaterThan(0.8);
  });
  it('draws hits that stay on the screen and avoid dark fringes', () => {
    let seed = 1;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const gap = fringeSpacing(SLIT_DEFAULT);
    const hits = Array.from({ length: 2000 }, () => sampleHit(SLIT_DEFAULT, 'both', random));
    expect(Math.max(...hits.map(Math.abs))).toBeLessThanOrEqual(SCREEN_HALF_MM);
    const near = (x: number) => hits.filter((h) => Math.abs(h - x) < 0.4).length;
    expect(near(0)).toBeGreaterThan(10 * near(gap / 2));
  });
});

describe('particle in a box', () => {
  it('has E₁ ≈ 0.376 eV for an electron in 1 nm, growing as n²/L²', () => {
    expect(boxEnergy(1, 1)).toBeCloseTo(0.376, 3);
    expect(boxEnergy(3, 1)).toBeCloseTo(9 * boxEnergy(1, 1));
    expect(boxEnergy(1, 2)).toBeCloseTo(boxEnergy(1, 1) / 4);
  });
  it('is normalised, with nodes, and gives photons of ΔE = hc/λ', () => {
    const n = 1000;
    const mean =
      Array.from({ length: n }, (_, i) => boxDensity(3, (i + 0.5) / n)).reduce((a, b) => a + b) / n;
    expect(mean).toBeCloseTo(1, 6);
    expect(boxDensity(2, 0.5)).toBeCloseTo(0);
    expect(boxWavelength(2, 1, 1)).toBeCloseTo(1099, 0);
  });
});

describe('tunnelling', () => {
  it('falls quickly with width, stays within 0..1 and is continuous at E = V', () => {
    const thin = tunnelProbability(1, 2, 0.2);
    const thick = tunnelProbability(1, 2, 0.6);
    expect(thin).toBeGreaterThan(10 * thick);
    for (const e of [0.5, 1, 2, 3, 5]) {
      const p = tunnelProbability(e, 2, 0.5);
      expect(p).toBeGreaterThan(0);
      expect(p).toBeLessThanOrEqual(1);
    }
    expect(tunnelProbability(2, 2, 0.5)).toBeCloseTo(tunnelProbability(2.0001, 2, 0.5), 3);
  });
});

describe('hadron builder', () => {
  it('recognises every listed hadron with the right charge', () => {
    for (const h of HADRONS)
      expect(combineQuarks(h.quarks)).toMatchObject({ kind: h.family, charge: h.charge, known: h });
  });
  it('always gives whole charges for colourless combinations', () => {
    for (const a of BUILD_QUARKS)
      for (const b of BUILD_QUARKS) {
        const meson = combineQuarks([a, `anti-${b}`]);
        expect(meson.kind === 'meson' && Number.isInteger(meson.charge)).toBe(true);
      }
    expect(combineQuarks(['anti-up', 'anti-up', 'anti-down'])).toMatchObject({
      kind: 'antibaryon',
      charge: -1,
      known: null,
    });
  });
  it('rejects mixed triples and waits for unfinished ones', () => {
    expect(combineQuarks([]).kind).toBe('incomplete');
    expect(combineQuarks(['up', 'down']).kind).toBe('incomplete');
    expect(combineQuarks(['up', 'down', 'anti-up']).kind).toBe('coloured');
  });
});
