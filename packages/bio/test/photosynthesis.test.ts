import { describe, expect, it } from 'vitest';

import {
  lightCompensation,
  limitingFactor,
  PHOTO_DEFAULT,
  photoCurve,
  photosynthesis,
} from '../src';

const base = PHOTO_DEFAULT;
const net = (x: Partial<typeof base>) => photosynthesis({ ...base, ...x }).net;

describe('photosynthesis', () => {
  it('only respires in the dark', () => {
    const r = photosynthesis({ ...base, light: 0 });
    expect(r.net).toBeCloseTo(-r.respiration);
  });
  it('rises with light, then levels off', () => {
    const light = photoCurve(base, 'light').map((p) => p.net);
    for (let i = 1; i < light.length; i++)
      expect(light[i]!).toBeGreaterThanOrEqual(light[i - 1]! - 1e-9);
    expect(net({ light: 300 }) - net({ light: 100 })).toBeGreaterThan(
      net({ light: 1900 }) - net({ light: 1700 })
    );
  });
  it('gives a typical C3 rate in full light and suffers in the heat', () => {
    expect(net({ light: 1500 })).toBeGreaterThan(15);
    expect(net({ light: 1500 })).toBeLessThan(25);
    expect(net({ light: 1500, temp: 42 })).toBeLessThan(net({ light: 1500 }) / 2);
  });
  it('lets a shade leaf break even in much dimmer light', () => {
    const sun = lightCompensation(base)!;
    const shade = lightCompensation({ ...base, leaf: 'shade' })!;
    expect(shade).toBeLessThan(sun / 2);
    expect(net({ light: sun })).toBeCloseTo(0, 3);
  });
  it('names the factor that helps most', () => {
    expect(limitingFactor({ ...base, light: 50 })?.factor).toBe('light');
    expect(limitingFactor({ ...base, light: 1500 })?.factor).toBe('co2');
    expect(limitingFactor({ ...base, light: 500, co2: 50 })?.factor).toBe('co2');
    expect(limitingFactor({ ...base, light: 1500, temp: 42 })).toMatchObject({
      factor: 'temp',
      direction: -1,
    });
  });
  it('uses red photons better than blue or green ones in dim light', () => {
    const red = net({ light: 80, color: 'red' });
    expect(red).toBeGreaterThan(net({ light: 80, color: 'blue' }));
    expect(red).toBeGreaterThan(net({ light: 80, color: 'green' }));
  });
});
