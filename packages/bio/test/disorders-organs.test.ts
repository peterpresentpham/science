import { describe, expect, it } from 'vitest';

import {
  AIDS_CD4,
  aidsYear,
  cd4At,
  cd4Course,
  CELL_BY_SLUG,
  DISORDER_IDS,
  DISORDERS,
  healthyLevel,
  IMMUNE_TARGETS,
  immuneOutcome,
  MYTHS,
  ORGANS,
  RESPONSE_LEVELS,
} from '../src';

describe('khi hệ miễn dịch trục trặc', () => {
  it('mỗi hàng có đúng một ô khoẻ mạnh', () => {
    for (const t of IMMUNE_TARGETS) {
      const ok = RESPONSE_LEVELS.filter((l) => !immuneOutcome(t, l).harmful);
      expect(ok).toEqual([healthyLevel(t)]);
    }
    expect(healthyLevel('germ')).toBe('moderate');
    expect(healthyLevel('self')).toBe('none');
  });

  it('mọi nhóm bệnh đều xuất hiện trong bảng và có tế bào thật', () => {
    const seen = new Set(
      IMMUNE_TARGETS.flatMap((t) => RESPONSE_LEVELS.map((l) => immuneOutcome(t, l).disorder))
    );
    for (const id of DISORDER_IDS) expect(seen.has(id)).toBe(true);
    for (const d of DISORDERS) for (const c of d.cells) expect(CELL_BY_SLUG.has(c)).toBe(true);
  });

  it('HIV không điều trị: xuống dưới 200 sau khoảng 8–11 năm', () => {
    const y = aidsYear(cd4Course(null));
    expect(y).not.toBeNull();
    expect(y!).toBeGreaterThan(8);
    expect(y!).toBeLessThan(11);
  });

  it('uống thuốc sớm thì không tới ngưỡng AIDS; uống muộn thì hồi lại', () => {
    expect(aidsYear(cd4Course(2))).toBeNull();
    expect(cd4At(10, 10)).toBeLessThan(AIDS_CD4);
    expect(cd4At(15, 10)).toBeGreaterThan(AIDS_CD4 * 2);
    expect(cd4At(1, 2)).toBe(cd4At(1, null));
  });
});

describe('hiểu lầm và cơ quan', () => {
  it('id duy nhất, đủ cả câu đúng lẫn sai', () => {
    expect(new Set(MYTHS.map((m) => m.id)).size).toBe(MYTHS.length);
    expect(MYTHS.some((m) => m.verdict)).toBe(true);
    expect(MYTHS.some((m) => !m.verdict)).toBe(true);
  });

  it('cơ quan nằm trong khung hình và chỉ tới tế bào có thật', () => {
    for (const o of ORGANS) {
      for (const [x, y] of o.at) {
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(200);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(420);
      }
      for (const c of o.cells) expect(CELL_BY_SLUG.has(c)).toBe(true);
    }
  });
});
