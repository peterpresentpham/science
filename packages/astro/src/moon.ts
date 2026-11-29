import { toJ2000 } from './precession';
import { sunLongitude } from './sun';
import { centuries, norm360, rad, yearOf } from './time';

/** Vị trí Mặt Trăng (độ), vài số hạng lớn nhất của Meeus ch. 47: sai số cỡ 0,3° */
export function moonPosition(jd: number): { lon: number; lat: number } {
  const T = centuries(jd);
  const L = 218.3164477 + 481267.88123421 * T;
  const D = rad(297.8501921 + 445267.1114034 * T);
  const M = rad(357.5291092 + 35999.0502909 * T);
  const Mp = rad(134.9633964 + 477198.8675055 * T);
  const F = rad(93.272095 + 483202.0175233 * T);
  const lon =
    L +
    6.289 * Math.sin(Mp) +
    1.274 * Math.sin(2 * D - Mp) +
    0.658 * Math.sin(2 * D) +
    0.214 * Math.sin(2 * Mp) -
    0.186 * Math.sin(M) -
    0.114 * Math.sin(2 * F);
  const lat =
    5.128 * Math.sin(F) +
    0.281 * Math.sin(Mp + F) +
    0.278 * Math.sin(Mp - F) +
    0.173 * Math.sin(2 * D - F);
  return { lon: toJ2000(norm360(lon), yearOf(jd)), lat };
}

/** Pha: góc Mặt Trăng – Mặt Trời (0 trăng non, 180 trăng tròn) */
export const moonPhaseAngle = (jd: number) =>
  norm360(moonPosition(jd).lon - toJ2000(sunLongitude(jd), yearOf(jd)));

/** Các lần trăng tròn trong khoảng [jd0, jd1): JD, tìm bằng chia đôi trên góc pha */
export function fullMoons(jd0: number, jd1: number): number[] {
  const out: number[] = [];
  const f = (jd: number) => ((moonPhaseAngle(jd) - 180 + 540) % 360) - 180;
  for (let a = jd0; a < jd1; a += 1) {
    const b = a + 1;
    const fa = f(a);
    const fb = f(b);
    if (fa < 0 && fb >= 0 && fb - fa < 90) {
      let lo = a;
      let hi = b;
      for (let i = 0; i < 30; i++) {
        const mid = (lo + hi) / 2;
        if (f(mid) < 0) lo = mid;
        else hi = mid;
      }
      out.push((lo + hi) / 2);
    }
  }
  return out;
}
