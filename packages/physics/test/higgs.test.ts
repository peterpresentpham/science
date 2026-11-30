import { describe, expect, it } from 'vitest';

import { CMS_YEARS, FOUR_LEPTON_EVENTS, LEPTON_CHANNELS, massHistogram } from '../src';

describe('CMS four-lepton events', () => {
  it('has the 278 published events with known channels and years', () => {
    expect(FOUR_LEPTON_EVENTS).toHaveLength(278);
    for (const e of FOUR_LEPTON_EVENTS) {
      expect(e.mass).toBeGreaterThan(70);
      expect(LEPTON_CHANNELS).toContain(e.channel);
      expect(CMS_YEARS).toContain(e.year);
    }
  });
  it('puts every event in range into exactly one bin', () => {
    const range = { min: 70, max: 180, width: 3 };
    const total = massHistogram(FOUR_LEPTON_EVENTS, range).reduce((s, b) => s + b.count, 0);
    expect(total).toBe(FOUR_LEPTON_EVENTS.filter((e) => e.mass >= 70 && e.mass < 180).length);
  });
  it('shows a Z cluster near 91 GeV', () => {
    const bins = massHistogram(FOUR_LEPTON_EVENTS, { min: 70, max: 180, width: 10 });
    expect(bins.reduce((a, b) => (b.count > a.count ? b : a)).from).toBe(90);
  });
});
