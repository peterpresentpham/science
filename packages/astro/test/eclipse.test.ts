import { describe, expect, it } from 'vitest';

import {
  coveredFraction,
  greatestSite,
  localSolar,
  lunarView,
  spanAround,
  syzygiesOf,
  type Syzygy,
} from '../src';

const ms = (jd: number) => (jd - 2440587.5) * 86_400_000;
const find = (day: string): Syzygy => {
  const e = syzygiesOf(Number(day.slice(0, 4))).find(
    (s) => s.type && new Date(ms(s.jd)).toISOString().startsWith(day)
  );
  if (!e) throw new Error(`không thấy kỳ ${day}`);
  return e;
};

describe('nhật thực, nguyệt thực', () => {
  // Giờ cực đại (UT), loại và gamma theo bảng của NASA (F. Espenak)
  it.each([
    ['1995-10-24T04:32:30Z', 'total', 0.3518],
    ['2027-02-06T15:59:33Z', 'annular', -0.2952],
    ['2027-08-02T10:06:36Z', 'total', 0.1421],
    ['2028-07-22T02:55:24Z', 'total', -0.6056],
  ])('nhật thực %s', (iso, type, gamma) => {
    const e = find(iso.slice(0, 10));
    expect(e.type).toBe(type);
    expect(Math.abs(ms(e.jd) - Date.parse(iso))).toBeLessThan(75_000);
    expect(e.gamma).toBeCloseTo(gamma, 2);
  });

  it.each([
    ['2025-09-07T18:11:45Z', 'total', 1.3619],
    ['2028-07-06T18:19:41Z', 'partial', 0.3892],
    ['2028-12-31T16:51:58Z', 'total', 1.2463],
  ])('nguyệt thực %s', (iso, type, magnitude) => {
    const e = find(iso.slice(0, 10));
    expect(e.type).toBe(type);
    expect(Math.abs(ms(e.jd) - Date.parse(iso))).toBeLessThan(75_000);
    expect(lunarView(e.jd).umbral).toBeCloseTo(magnitude, 1);
  });

  it('Phan Thiết 1995 toàn phần, Hà Nội chỉ một phần', () => {
    const e = find('1995-10-24');
    const pt = localSolar(e, { lat: 10.93, lon: 108.1 });
    expect(pt.view.phase).toBe('total');
    const seconds = (pt.central![1] - pt.central![0]) * 86_400;
    expect(seconds).toBeGreaterThan(90);
    expect(seconds).toBeLessThan(130);
    const hn = localSolar(e, { lat: 21.03, lon: 105.85 });
    expect(hn.view.phase).toBe('partial');
    expect(hn.central).toBeNull();
  });

  it('nơi rõ nhất năm 2027 ở Ai Cập, toàn phần hơn 6 phút', () => {
    const e = find('2027-08-02');
    const s = greatestSite(e);
    expect(s.lat).toBeCloseTo(25.5, 0);
    expect(s.lon).toBeCloseTo(33.2, 0);
    const c = localSolar(e, s).central!;
    expect((c[1] - c[0]) * 1440).toBeCloseTo(6.4, 0);
  });

  it('toàn phần 31/12/2028 dài 71 phút', () => {
    const e = find('2028-12-31');
    const s = spanAround((jd) => lunarView(jd).umbral >= 1, e.jd, 0.1)!;
    expect(Math.abs((s[1] - s[0]) * 1440 - 71)).toBeLessThan(2);
  });

  it('phần bị che', () => {
    expect(coveredFraction(3, 1, 1)).toBe(0);
    expect(coveredFraction(0, 1, 1.05)).toBe(1);
    expect(coveredFraction(0, 1, 0.9)).toBeCloseTo(0.81, 9);
    expect(coveredFraction(1, 1, 1)).toBeCloseTo(0.391, 3);
  });
});
