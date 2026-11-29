import { describe, expect, it } from 'vitest';

import {
  fractionText,
  HADRONS,
  hadronsWith,
  isFermion,
  PARTICLE_BY_SLUG,
  PARTICLES,
  scaleEnergy,
} from '../src';

const charge = (slug: string) => {
  const p = PARTICLE_BY_SLUG.get(slug.replace(/^anti-/, ''))!;
  const q = p.charge.n / p.charge.d;
  return slug.startsWith('anti-') ? -q : q;
};

describe('Standard Model particles', () => {
  it('has the 17 particles: 6 quarks, 6 leptons, 4 gauge bosons, 1 scalar', () => {
    expect(PARTICLES).toHaveLength(17);
    const count = (k: string) => PARTICLES.filter((p) => p.kind === k).length;
    expect([count('quark'), count('lepton'), count('gauge'), count('scalar')]).toEqual([
      6, 6, 4, 1,
    ]);
  });

  it('uses unique slugs and unique grid cells', () => {
    expect(new Set(PARTICLES.map((p) => p.slug)).size).toBe(17);
    expect(new Set(PARTICLES.map((p) => `${p.grid.row}:${p.grid.col}`)).size).toBe(17);
  });

  it('fermions have spin 1/2, bosons integer spin', () => {
    for (const p of PARTICLES) {
      if (p.kind === 'quark' || p.kind === 'lepton') expect(isFermion(p)).toBe(true);
      else expect(isFermion(p)).toBe(false);
    }
  });

  it('every generation sums to zero charge (3 colours × quarks + leptons)', () => {
    for (const g of [1, 2, 3]) {
      const sum = PARTICLES.filter((p) => p.generation === g).reduce(
        (s, p) => s + (p.charge.n / p.charge.d) * (p.kind === 'quark' ? 3 : 1),
        0
      );
      expect(sum).toBeCloseTo(0, 10);
    }
  });

  it('masses increase with generation within each family row', () => {
    for (const row of [1, 2, 3]) {
      const ms = PARTICLES.filter((p) => p.grid.row === row && p.generation)
        .sort((a, b) => a.grid.col - b.grid.col)
        .map((p) => p.mass.ev);
      expect([...ms].sort((a, b) => a - b)).toEqual(ms);
    }
  });
});

describe('hadrons', () => {
  it('quark content adds up to the hadron charge', () => {
    for (const h of HADRONS) {
      const q = h.quarks.reduce((s, x) => s + charge(x), 0);
      expect(q).toBeCloseTo(h.charge, 10);
      expect(h.quarks).toHaveLength(h.family === 'baryon' ? 3 : 2);
    }
  });

  it('finds hadrons containing a quark or its antiquark', () => {
    expect(hadronsWith('up').map((h) => h.slug)).toContain('proton');
    expect(hadronsWith('strange').map((h) => h.slug)).toEqual([
      'kaon-plus',
      'lambda',
      'omega-minus',
    ]);
  });
});

describe('formatting helpers', () => {
  it('formats fractions with a Unicode minus', () => {
    expect(fractionText({ n: -1, d: 3 })).toBe('−1/3');
    expect(fractionText({ n: 2, d: 3 }, true)).toBe('+2/3');
    expect(fractionText({ n: 0, d: 1 }, true)).toBe('0');
  });

  it('picks a readable energy unit', () => {
    expect(scaleEnergy(172.57e9)).toEqual({ value: 172.57, unit: 'GeV' });
    expect(scaleEnergy(0.51099895e6).unit).toBe('keV');
    expect(scaleEnergy(0.45)).toEqual({ value: 0.45, unit: 'eV' });
  });
});
