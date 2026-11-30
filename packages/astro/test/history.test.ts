import { describe, expect, it } from 'vitest';

import { SIGN_ORIGINS, signDays, SIGNS, STARS } from '../src';

describe('signs', () => {
  it('lists the 12 signs with the usual tropical dates', () => {
    const days = signDays(2026);
    expect(days.map((d) => d.id)).toEqual([...SIGNS]);
    expect(days[0]!.from).toMatch(/^2026-03-2[01]$/);
    const cap = days.find((d) => d.id === 'capricorn')!;
    expect(cap.from).toMatch(/^2026-12-2[12]$/);
    expect(cap.to).toMatch(/^2026-01-(19|20)$/);
  });
  it('gives every sign its own constellation', () => {
    expect(new Set(SIGNS.map((s) => SIGN_ORIGINS[s].constellation)).size).toBe(12);
  });
  it('knows the brightest first-magnitude stars by name', () => {
    for (const s of ['Aldebaran', 'Regulus', 'Spica', 'Antares'])
      expect(STARS.some((x) => x.name === s)).toBe(true);
  });
});
