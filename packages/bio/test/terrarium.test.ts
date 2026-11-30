import { describe, expect, it } from 'vitest';

import {
  checkJar,
  JAR_DEFAULT,
  jarAdvice,
  LIDS,
  PLANT_BY_SLUG,
  saturationVapour,
  simulateJar,
} from '../src';

const run = (x: Partial<typeof JAR_DEFAULT> = {}) => {
  const input = { ...JAR_DEFAULT, ...x };
  const points = simulateJar(input);
  return { points, advice: jarAdvice(input, points), last: points.at(-1)! };
};
const pick = (...slugs: string[]) => slugs.map((s) => PLANT_BY_SLUG.get(s)!);

describe('terrarium model', () => {
  it('uses the right saturated vapour density (about 17.3 g/m³ at 20 °C)', () => {
    expect(saturationVapour(20)).toBeCloseTo(17.3, 0);
  });
  it('keeps every quantity physical', () => {
    for (const lid of LIDS)
      for (const p of run({ lid, light: 1000 }).points) {
        for (const v of [p.co2, p.soil, p.glass, p.humidity]) expect(v).toBeGreaterThanOrEqual(0);
        expect(p.humidity).toBeLessThanOrEqual(1);
      }
  });
  it('uses up CO₂ by day and builds it up by night in a sealed jar', () => {
    const { points } = run();
    expect(points[12]!.co2).toBeLessThan(200);
    expect(points[24]!.co2).toBeGreaterThan(1000);
  });
  it('recycles water when sealed and dries out when open', () => {
    const sealed = run().last;
    const open = run({ lid: 'open' }).last;
    expect(sealed.soil + sealed.glass).toBeGreaterThan(JAR_DEFAULT.waterMl * 0.95);
    expect(open.soil).toBeLessThan(JAR_DEFAULT.waterMl * 0.7);
  });
  it('warns about heat, darkness and drying', () => {
    expect(run().advice).toEqual(['balanced']);
    expect(run({ light: 1200 }).advice).toContain('hot');
    expect(run({ light: 0 }).advice).toContain('dark');
    expect(run({ lid: 'open' }).advice).toContain('drying');
  });
});

describe('terrarium builder', () => {
  it('accepts matching plants and flags the rest', () => {
    expect(checkJar('closed', pick('fittonia', 'maidenhair-fern'))).toEqual([]);
    expect(checkJar('closed', pick('echeveria', 'fittonia')).map((i) => i.type)).toEqual([
      'unsuitable',
      'light',
      'water',
    ]);
    expect(checkJar('closed', pick('pothos'))).toEqual([{ type: 'tooHumid', slug: 'pothos' }]);
    expect(checkJar('open', pick('pothos'))).toEqual([]);
  });
});
