import { describe, expect, it } from 'vitest';

import {
  distanceToCenter,
  galacticPosition,
  GALAXY_KINDS,
  GALAXY_PLACES,
  SUN_TO_CENTER_KPC,
} from '../src';

const by = (id: string) => GALAXY_PLACES.find((p) => p.id === id)!;

describe('Dải Ngân Hà', () => {
  it('hướng l = 0 dẫn tới tâm, l = 90 sang trái khi nhìn từ cực Bắc', () => {
    expect(Math.hypot(...galacticPosition(0, 0, SUN_TO_CENTER_KPC))).toBeCloseTo(0, 9);
    expect(galacticPosition(90, 0, 1)[0]).toBeCloseTo(-1, 9);
    expect(galacticPosition(0, 90, 1)[1]).toBeCloseTo(1, 9);
  });

  it('khoảng cách tới tâm khớp tài liệu', () => {
    expect(distanceToCenter(by('sun'))).toBeCloseTo(SUN_TO_CENTER_KPC, 6);
    expect(distanceToCenter(by('sgrA'))).toBeLessThan(0.02);
    // Harris: Omega Centauri 6,4 kpc; M13 8,4 kpc
    expect(distanceToCenter(by('omegaCen'))).toBeCloseTo(6.4, 0);
    expect(distanceToCenter(by('m13'))).toBeCloseTo(8.4, 0);
  });

  it('mỗi loại đều có điểm, id không trùng, nhánh xoắn nằm trong đĩa', () => {
    for (const k of GALAXY_KINDS)
      expect(
        GALAXY_PLACES.some((p) => p.kind === k),
        k
      ).toBe(true);
    expect(new Set(GALAXY_PLACES.map((p) => p.id)).size).toBe(GALAXY_PLACES.length);
    for (const p of GALAXY_PLACES.filter((x) => x.kind === 'structure'))
      expect(distanceToCenter(p)).toBeLessThan(16);
  });
});
