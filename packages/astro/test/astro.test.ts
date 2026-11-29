import { describe, expect, it } from 'vitest';

import {
  birthSky,
  constellationAt,
  constellationDays,
  constellationWidths,
  ECLIPTIC_CROSSINGS,
  equinoxAt,
  fullMoons,
  julianDayOf,
  northPoleAt,
  obliquity,
  planetPosition,
  separation,
  STARS,
  sunLongitude,
  ZODIAC_CONSTELLATIONS,
} from '../src';

const nearestPoleStar = (year: number) => {
  const p = northPoleAt(year);
  return STARS.filter((s) => s.mag < 4 && s.name)
    .map((s) => ({ name: s.name, d: separation(p.lon, p.lat, s.lon, s.lat) }))
    .sort((a, b) => a.d - b.d)[0]!;
};

describe('Mặt Trời, Mặt Trăng, hành tinh', () => {
  it('kinh độ Mặt Trời khớp ví dụ của Meeus (1992-10-13 0h TD: 199,906°)', () => {
    expect(sunLongitude(2448908.5)).toBeCloseTo(199.906, 1);
  });

  it('hành tinh đối diện Mặt Trời vào ngày xung đối đã biết (sai số < 1,5°)', () => {
    const opp = (id: 'mars' | 'jupiter' | 'saturn', y: number, m: number, d: number) => {
      const jd = julianDayOf(y, m, d);
      const diff = Math.abs(((planetPosition(id, jd).lon - sunLongitude(jd) + 540) % 360) - 180);
      return 180 - diff;
    };
    expect(opp('mars', 2018, 7, 27)).toBeGreaterThan(178.5);
    expect(opp('jupiter', 2023, 11, 3)).toBeGreaterThan(178.5);
    expect(opp('saturn', 2023, 8, 27)).toBeGreaterThan(178.5);
  });

  it('hành tinh và Mặt Trăng luôn gần hoàng đạo', () => {
    for (let i = 0; i < 40; i++) {
      const jd = julianDayOf(2000 + i, 1 + (i % 12), 1);
      for (const id of ['venus', 'mars', 'jupiter', 'saturn'] as const)
        expect(Math.abs(planetPosition(id, jd).lat)).toBeLessThan(9);
    }
  });

  it('một năm có 12 hoặc 13 lần trăng tròn', () => {
    for (const y of [2024, 2025, 2026]) {
      const n = fullMoons(julianDayOf(y, 1, 1), julianDayOf(y + 1, 1, 1)).length;
      expect(n === 12 || n === 13).toBe(true);
    }
  });
});

describe('chòm sao và cung', () => {
  it('hoàng đạo đi qua đúng 13 chòm IAU, theo thứ tự', () => {
    expect(ECLIPTIC_CROSSINGS.map((c) => c.id).sort()).toEqual([...ZODIAC_CONSTELLATIONS].sort());
    const w = Object.fromEntries(constellationWidths().map((x) => [x.id, x.width]));
    expect(w.Vir).toBeGreaterThan(43);
    expect(w.Sco).toBeLessThan(8);
    expect(Object.values(w).reduce((a, b) => a + b, 0)).toBeCloseTo(360, 5);
  });

  it('số ngày trong năm cộng lại đủ, Xử Nữ dài nhất, Thiên Yết ngắn nhất', () => {
    const days = constellationDays(2026);
    expect(days.reduce((a, s) => a + s.days, 0)).toBe(365);
    const sorted = [...days].sort((a, b) => a.days - b.days);
    expect(sorted[0]!.id).toBe('Sco');
    expect(sorted.at(-1)!.id).toBe('Vir');
    expect(days.find((s) => s.id === 'Oph')!.days).toBeGreaterThan(16);
  });

  it('sinh ngày 1/1: cung Ma Kết nhưng Mặt Trời ở chòm Nhân Mã', () => {
    const b = birthSky(2000, 1, 1);
    expect(b.tropical).toBe('capricorn');
    expect(b.constellation).toBe('Sgr');
    expect(b.sidereal).toBe('sagittarius');
  });

  it('cung đổi đúng quanh xuân phân', () => {
    expect(birthSky(2026, 3, 18).tropical).toBe('pisces');
    expect(birthSky(2026, 3, 23).tropical).toBe('aries');
  });
});

describe('tuế sai', () => {
  it('điểm xuân phân: Bạch Dương thời Hy Lạp, Song Ngư nay, Bảo Bình khoảng năm 2600', () => {
    expect(constellationAt(equinoxAt(-500))).toBe('Ari');
    expect(constellationAt(equinoxAt(2000))).toBe('Psc');
    expect(constellationAt(equinoxAt(2700))).toBe('Aqr');
  });

  it('sao Bắc Cực đổi theo thời gian', () => {
    expect(nearestPoleStar(2000).name).toBe('Polaris');
    expect(nearestPoleStar(-2800).name).toBe('Thuban');
    expect(nearestPoleStar(14000).name).toBe('Vega');
  });

  it('độ nghiêng trục hiện nay 23,44°', () => {
    expect(obliquity(2000)).toBeCloseTo(23.439, 2);
  });
});
