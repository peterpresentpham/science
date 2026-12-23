import { describe, expect, it } from 'vitest';

import {
  bodyAxes,
  heliocentricLongitude,
  julianDayOf,
  lightMinutes,
  moonPosition,
  orbitPoint,
  orbitState,
  SATELLITE_IDS,
  satelliteDirection,
  SOLAR_BODIES,
  SOLAR_BODY_IDS,
  SOLAR_PLANET_IDS,
  solarDistance,
  sunLongitudeJ2000,
  type Vec3,
} from '../src';

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const angle = (a: Vec3, b: Vec3) =>
  (Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * 180) / Math.PI;
const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const jd = julianDayOf(2026, 12, 23);

describe('Hệ Mặt Trời', () => {
  it('khoảng cách tới Mặt Trời nằm giữa cận điểm và viễn điểm', () => {
    for (const id of SOLAR_PLANET_IDS) {
      const { a, e } = orbitState(id, jd);
      const r = solarDistance(id, jd);
      expect(r).toBeGreaterThanOrEqual(a * (1 - e) - 1e-9);
      expect(r).toBeLessThanOrEqual(a * (1 + e) + 1e-9);
    }
  });

  it('chu kỳ quỹ đạo và bán trục lớn khớp định luật Kepler 3', () => {
    for (const id of SOLAR_PLANET_IDS) {
      const years = SOLAR_BODIES[id].orbitDays! / 365.256;
      expect(years / orbitState(id, jd).a ** 1.5).toBeCloseTo(1, 2);
    }
  });

  it('Trái Đất ở phía đối diện hướng nhìn thấy Mặt Trời', () => {
    const d = (heliocentricLongitude('earth', jd) - sunLongitudeJ2000(jd) + 360) % 360;
    expect(Math.abs(d - 180)).toBeLessThan(0.1);
  });

  it('xung đối Sao Hải Vương 23/9/2025 và Sao Thiên Vương 21/11/2025', () => {
    for (const [id, day] of [
      ['neptune', julianDayOf(2025, 9, 23)],
      ['uranus', julianDayOf(2025, 11, 21)],
    ] as const) {
      const d = (heliocentricLongitude(id, day) - heliocentricLongitude('earth', day) + 540) % 360;
      expect(Math.abs(d - 180)).toBeLessThan(1);
    }
  });

  it('trục quay (cực IAU) nghiêng đúng so với quỹ đạo', () => {
    for (const id of SOLAR_PLANET_IDS) {
      const { p, q } = orbitState(id, jd);
      const { pole } = bodyAxes(id, jd);
      const { tiltDeg, w } = SOLAR_BODIES[id];
      // IAU gọi cực phía Bắc hoàng đạo là cực Bắc; quay ngược thể hiện ở dấu của w
      const spin = (w[1] < 0 ? pole.map((v) => -v) : pole) as Vec3;
      // Sao Hải Vương lệch gần 0,5° vì bỏ số hạng chương động lớn của nó
      expect(Math.abs(angle(spin, norm(cross(p, q))) - tiltDeg), id).toBeLessThan(0.6);
    }
  });

  it('trục và kinh tuyến gốc vuông góc, dài 1', () => {
    for (const id of SOLAR_BODY_IDS) {
      const { pole, meridian } = bodyAxes(id, jd);
      expect(Math.hypot(...pole)).toBeCloseTo(1, 9);
      expect(Math.hypot(...meridian)).toBeCloseTo(1, 9);
      expect(dot(pole, meridian)).toBeCloseTo(0, 9);
    }
  });

  it('vệ tinh quay về đúng chỗ sau một chu kỳ, Mặt Trăng quay một mặt về Trái Đất', () => {
    for (const id of SATELLITE_IDS.filter((x) => x !== 'moon')) {
      const T = SOLAR_BODIES[id].orbitDays!;
      expect(angle(satelliteDirection(id, jd), satelliteDirection(id, jd + T))).toBeLessThan(0.5);
      expect(angle(satelliteDirection(id, jd), satelliteDirection(id, jd + T / 2))).toBeGreaterThan(
        179
      );
    }
    // Bình động tối đa khoảng 8–10°
    const [x, y, z] = satelliteDirection('moon', jd);
    expect(angle([-x, -y, -z], bodyAxes('moon', jd).meridian)).toBeLessThan(11);
    expect(moonPosition(jd).lat).toBeCloseTo((Math.asin(z) * 180) / Math.PI, 6);
  });

  it('ánh sáng từ Mặt Trời tới Trái Đất mất khoảng 8,3 phút', () => {
    expect(lightMinutes(1)).toBeCloseTo(8.317, 2);
    expect(Math.hypot(...orbitPoint(orbitState('earth', jd)))).toBeCloseTo(0.984, 2);
  });
});

describe('Sao Diêm Vương', () => {
  it('ở ngoài Sao Hải Vương từ 1999, từng ở trong hồi 1989', () => {
    expect(solarDistance('pluto', jd)).toBeGreaterThan(solarDistance('neptune', jd));
    const y1989 = julianDayOf(1989, 9, 5);
    expect(solarDistance('pluto', y1989)).toBeLessThan(solarDistance('neptune', y1989));
  });
});
