import { describe, expect, it } from 'vitest';

import {
  absorbance,
  absorbedFraction,
  leafColor,
  MECHANISMS,
  peakWavelength,
  type PigmentMix,
  PIGMENTS,
  PLANT_BY_SLUG,
  PLANTS,
  reflectance,
  spectrumToXYZ,
  WAVELENGTHS,
  xyzToRgb,
} from '../src';

const none: PigmentMix = { chlorophyllA: 0, chlorophyllB: 0, carotenoid: 0, anthocyanin: 0 };
const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
const green: PigmentMix = {
  chlorophyllA: 1.1,
  chlorophyllB: 0.38,
  carotenoid: 0.3,
  anthocyanin: 0,
};

describe('pigment spectra', () => {
  it('peak where textbooks say (in vivo, ±10 nm)', () => {
    expect(Math.abs(peakWavelength('chlorophyllA') - 435)).toBeLessThanOrEqual(10);
    expect(Math.abs(peakWavelength('chlorophyllB') - 460)).toBeLessThanOrEqual(10);
    expect(Math.abs(peakWavelength('carotenoid') - 450)).toBeLessThanOrEqual(10);
    expect(Math.abs(peakWavelength('anthocyanin') - 535)).toBeLessThanOrEqual(10);
  });

  it('chlorophyll absorbs red and blue far more than green', () => {
    expect(absorbance('chlorophyllA', 675)).toBeGreaterThan(3 * absorbance('chlorophyllA', 550));
    expect(absorbance('chlorophyllA', 435)).toBeGreaterThan(5 * absorbance('chlorophyllA', 550));
    // Anthocyanin thì ngược lại: nuốt ánh sáng lục
    expect(absorbance('anthocyanin', 540)).toBeGreaterThan(5 * absorbance('anthocyanin', 650));
  });

  it('reflectance stays within 0..1 and more pigment never reflects more', () => {
    for (const nm of WAVELENGTHS) {
      const thin = reflectance(green, nm);
      const thick = reflectance({ ...green, chlorophyllA: 3 }, nm);
      expect(thin).toBeGreaterThan(0);
      expect(thin).toBeLessThanOrEqual(1);
      expect(thick).toBeLessThanOrEqual(thin + 1e-12);
    }
    expect(absorbedFraction(green)).toBeGreaterThan(absorbedFraction(none));
  });
});

describe('leaf colour', () => {
  it('a perfect white reflector is white', () => {
    const [r, g, b] = xyzToRgb(spectrumToXYZ(() => 1));
    for (const c of [r, g, b]) expect(c).toBeGreaterThan(245);
  });

  it('pigment-free tissue is a light neutral', () => {
    const [r, g, b] = rgb(leafColor(none));
    expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThan(12);
    expect(g).toBeGreaterThan(170);
  });

  it('chlorophyll makes green, carotenoid alone makes yellow, anthocyanin makes pink-red', () => {
    const [r1, g1, b1] = rgb(leafColor(green));
    expect(g1).toBeGreaterThan(r1);
    expect(g1).toBeGreaterThan(b1);
    const [r2, g2, b2] = rgb(leafColor({ ...none, carotenoid: 0.55 }));
    expect(r2).toBeGreaterThan(b2 + 80);
    expect(g2).toBeGreaterThan(b2 + 80);
    const [r3, g3] = rgb(leafColor({ ...none, anthocyanin: 0.4 }));
    expect(r3).toBeGreaterThan(g3 + 50);
  });

  it('structural colour pushes the leaf towards blue', () => {
    const plain = rgb(leafColor(green));
    const sheen = rgb(leafColor({ ...green, structural: 1 }));
    expect(sheen[2] - sheen[1]).toBeGreaterThan(plain[2] - plain[1]);
    expect(sheen[2]).toBeGreaterThan(plain[2] + 60);
  });
});

describe('plants', () => {
  it('have unique slugs, both languages, a source, a main region and known mechanisms', () => {
    expect(PLANT_BY_SLUG.size).toBe(PLANTS.length);
    for (const p of PLANTS) {
      expect(p.slug).toMatch(/^[a-z-]+$/);
      for (const f of [p.name, p.why, p.water, p.fact]) {
        expect(f.vi.length).toBeGreaterThan(0);
        expect(f.en.length).toBeGreaterThan(0);
      }
      expect(p.source).toMatch(/^https:\/\//);
      expect(p.regions[0]!.id).toBe('main');
      expect(new Set(p.regions.map((r) => r.id)).size).toBe(p.regions.length);
      for (const m of p.mechanisms) expect(MECHANISMS).toContain(m);
      for (const r of p.regions)
        for (const k of PIGMENTS) expect(r.mix[k]).toBeGreaterThanOrEqual(0);
    }
  });

  it('every colour mechanism has at least one example plant', () => {
    for (const m of MECHANISMS) expect(PLANTS.some((p) => p.mechanisms.includes(m))).toBe(true);
  });

  it('red and purple leaves still contain chlorophyll', () => {
    for (const p of PLANTS.filter((x) => x.mechanisms.includes('masked'))) {
      expect(p.regions[0]!.mix.chlorophyllA).toBeGreaterThan(0.1);
    }
  });

  it('succulents are never recommended for closed terrariums', () => {
    expect(PLANT_BY_SLUG.get('echeveria')!.terrarium).toBe('none');
  });
});
