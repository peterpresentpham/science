import { toJ2000 } from './precession';
import { centuries, norm360, rad, yearOf } from './time';

/**
 * Kinh độ hoàng đạo biểu kiến của Mặt Trời (độ, xuân phân của ngày đó), thuật toán độ chính xác thấp
 * của Meeus (Astronomical Algorithms, ch. 25): sai số dưới 0,01°.
 */
export function sunLongitude(jd: number): number {
  const T = centuries(jd);
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = rad(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  const omega = rad(125.04 - 1934.136 * T);
  return norm360(L0 + C - 0.00569 - 0.00478 * Math.sin(omega));
}

/** Kinh độ của Mặt Trời trong khung J2000 (để so với vị trí sao và ranh giới chòm) */
export const sunLongitudeJ2000 = (jd: number) => toJ2000(sunLongitude(jd), yearOf(jd));
