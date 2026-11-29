import { describe, expect, it } from 'vitest';

import {
  CELL_BY_SLUG,
  hoursAt,
  IMMUNE_CELLS,
  JOURNEY_STAGES,
  LAST_STAGE,
  positionAt,
  ramp,
  responseAt,
  stageAt,
} from '../src';

/** Thời điểm (giờ) mà một đường cong đạt đỉnh, quét trên thang log từ 1 phút tới 1 năm */
function peakHours(key: keyof ReturnType<typeof responseAt>): number {
  let best = 0;
  let at = 0;
  for (let e = -1.8; e <= 3.9; e += 0.01) {
    const h = 10 ** e;
    const v = responseAt(h)[key];
    if (v > best) {
      best = v;
      at = h;
    }
  }
  return at;
}

describe('immune cells', () => {
  it('have unique slugs, both languages and a source', () => {
    expect(CELL_BY_SLUG.size).toBe(IMMUNE_CELLS.length);
    for (const c of IMMUNE_CELLS) {
      expect(c.slug).toMatch(/^[a-z-]+$/);
      for (const f of [c.name, c.role, c.where, c.fact]) {
        expect(f.vi.length).toBeGreaterThan(0);
        expect(f.en.length).toBeGreaterThan(0);
      }
      expect(c.source).toMatch(/^https:\/\//);
      if (c.sizeUm) expect(c.sizeUm[0]).toBeLessThanOrEqual(c.sizeUm[1]);
    }
  });

  it('blood shares stay plausible (counted types sum to under 100 %)', () => {
    const total = IMMUNE_CELLS.reduce((s, c) => s + (c.bloodShare ?? 0), 0);
    expect(total).toBeGreaterThan(60);
    expect(total).toBeLessThan(100);
    expect(CELL_BY_SLUG.get('neutrophil')!.bloodShare).toBeGreaterThan(
      CELL_BY_SLUG.get('basophil')!.bloodShare!
    );
  });

  it('NK cells are innate even though they come from the lymphoid line', () => {
    const nk = CELL_BY_SLUG.get('nk-cell')!;
    expect(nk.branch).toBe('innate');
    expect(nk.lineage).toBe('lymphoid');
  });
});

describe('journey', () => {
  it('stages are in time order and reference known cells', () => {
    for (let i = 1; i < JOURNEY_STAGES.length; i++) {
      expect(JOURNEY_STAGES[i]!.hours).toBeGreaterThan(JOURNEY_STAGES[i - 1]!.hours);
    }
    for (const s of JOURNEY_STAGES) for (const c of s.cells) expect(CELL_BY_SLUG.has(c)).toBe(true);
  });

  it('ramp is monotonic and bounded', () => {
    expect(ramp(1, 2, 8)).toBe(0);
    expect(ramp(9, 2, 8)).toBe(1);
    expect(ramp(4, 2, 8)).toBeCloseTo(0.5);
    expect(ramp(3, 2, 8)).toBeLessThan(ramp(5, 2, 8));
  });

  it('levels stay within 0..1', () => {
    for (let e = -2; e <= 4; e += 0.05) {
      for (const v of Object.values(responseAt(10 ** e))) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });

  it('follows the textbook order: inflammation, neutrophils, macrophages, antibodies', () => {
    const order = (['inflammation', 'neutrophils', 'macrophages', 'antibodies'] as const).map(
      peakHours
    );
    for (let i = 1; i < order.length; i++) expect(order[i]).toBeGreaterThan(order[i - 1]!);
    // Bạch cầu trung tính đạt đỉnh trong ngày đầu, kháng thể sau khoảng một tuần
    expect(peakHours('neutrophils')).toBeLessThan(48);
    expect(peakHours('antibodies')).toBeGreaterThan(24 * 7);
  });

  it('bacteria are gone by two weeks while memory remains', () => {
    const late = responseAt(24 * 60);
    expect(responseAt(24 * 14).bacteria).toBeLessThan(0.01);
    expect(late.memory).toBeGreaterThan(0.9);
    expect(late.antibodies).toBeLessThan(responseAt(24 * 12).antibodies);
  });

  it('slider position and hours round-trip, stages sit on whole positions', () => {
    for (let p = 0; p <= LAST_STAGE; p += 0.25) expect(positionAt(hoursAt(p))).toBeCloseTo(p, 6);
    JOURNEY_STAGES.forEach((s, i) => {
      expect(hoursAt(i)).toBeCloseTo(s.hours, 6);
      expect(stageAt(i + 0.2).id).toBe(s.id);
    });
    expect(hoursAt(-1)).toBe(JOURNEY_STAGES[0]!.hours);
    expect(positionAt(1e9)).toBe(LAST_STAGE);
  });
});
