import type { Vec3 } from './planets';
import { sunLongitude } from './sun';
import { centuries, deg, J2000, julianDay, rad } from './time';

/**
 * Nhật thực và nguyệt thực tính từ vị trí Mặt Trời, Mặt Trăng (Meeus, Astronomical Algorithms, ch. 25, 47, 54).
 * Sai số giờ cực đại cỡ một phút trong khoảng 1900–2100, đủ cho mô phỏng, không đủ để lên kế hoạch đi quan sát.
 *
 * Khung gắn với Trái Đất: x về (0°, 0°), y về (0°, 90° Đông), z về cực Bắc; đơn vị là bán kính xích đạo.
 */
export const EARTH_KM = 6378.137;
export const SUN_R = 696_000 / EARTH_KM;
export const MOON_R = 0.2724;
const AU = 149_597_870.7 / EARTH_KM;
/** 1 − độ dẹt của Trái Đất */
const POLAR = 1 - 1 / 298.257;

// D, M, M', F, hệ số kinh độ (10⁻⁶ độ), hệ số khoảng cách (m)
// prettier-ignore
const LON: readonly number[] = [
  0,0,1,0,6288774,-20905355, 2,0,-1,0,1274027,-3699111, 2,0,0,0,658314,-2955968, 0,0,2,0,213618,-569925,
  0,1,0,0,-185116,48888, 0,0,0,2,-114332,-3149, 2,0,-2,0,58793,246158, 2,-1,-1,0,57066,-152138,
  2,0,1,0,53322,-170733, 2,-1,0,0,45758,-204586, 0,1,-1,0,-40923,-129620, 1,0,0,0,-34720,108743,
  0,1,1,0,-30383,104755, 2,0,0,-2,15327,10321, 0,0,1,2,-12528,0, 0,0,1,-2,10980,79661,
  4,0,-1,0,10675,-34782, 0,0,3,0,10034,-23210, 4,0,-2,0,8548,-21636, 2,1,-1,0,-7888,24208,
  2,1,0,0,-6766,30824, 1,0,-1,0,-5163,-8379, 1,1,0,0,4987,-16675, 2,-1,1,0,4036,-12831,
  2,0,2,0,3994,-10445, 4,0,0,0,3861,-11650, 2,0,-3,0,3665,14403, 0,1,-2,0,-2689,-7003,
  2,0,-1,2,-2602,0, 2,-1,-2,0,2390,10056, 1,0,1,0,-2348,6322, 2,-2,0,0,2236,-9884,
  0,1,2,0,-2120,5751, 0,2,0,0,-2069,0, 2,-2,-1,0,2048,-4950, 2,0,1,-2,-1773,4130,
  2,0,0,2,-1595,0, 4,-1,-1,0,1215,-3958, 0,0,2,2,-1110,0, 3,0,-1,0,-892,3258,
  2,1,1,0,-810,2616, 4,-1,-2,0,759,-1897, 0,2,-1,0,-713,-2117, 2,2,-1,0,-700,2354,
];
// D, M, M', F, hệ số vĩ độ (10⁻⁶ độ)
// prettier-ignore
const LAT: readonly number[] = [
  0,0,0,1,5128122, 0,0,1,1,280602, 0,0,1,-1,277693, 2,0,0,-1,173237, 2,0,-1,1,55413, 2,0,-1,-1,46271,
  2,0,0,1,32573, 0,0,2,1,17198, 2,0,1,-1,9266, 0,0,2,-1,8822, 2,-1,0,-1,8216, 2,0,-2,-1,4324,
  2,0,1,1,4200, 2,1,0,-1,-3359, 2,-1,-1,1,2463, 2,-1,0,1,2211, 2,-1,-1,-1,2065, 0,1,-1,-1,-1870,
  4,0,-1,-1,1828, 0,1,0,1,-1794, 0,0,0,3,-1749, 0,1,-1,1,-1565, 1,0,0,1,-1491, 0,1,1,1,-1475,
  0,1,1,-1,-1410, 0,1,0,-1,-1344, 1,0,0,-1,-1335, 0,0,3,1,1107, 4,0,0,-1,1021, 4,0,-1,1,833,
];

/** Vị trí địa tâm của Mặt Trăng: độ (hoàng đạo của ngày) và khoảng cách km; `jd` theo giờ động lực (TT) */
export function moonPrecise(jd: number): { lon: number; lat: number; km: number } {
  const T = centuries(jd);
  const L = rad(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
  const D = rad(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T);
  const M = rad(357.5291092 + 35999.0502909 * T);
  const Mp = rad(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T);
  const F = rad(93.272095 + 483202.0175233 * T - 0.0036539 * T * T);
  const E = 1 - 0.002516 * T;
  const A1 = rad(119.75 + 131.849 * T);
  const A2 = rad(53.09 + 479264.29 * T);
  const A3 = rad(313.45 + 481266.484 * T);
  let l = 3958 * Math.sin(A1) + 1962 * Math.sin(L - F) + 318 * Math.sin(A2);
  let r = 0;
  for (let i = 0; i < LON.length; i += 6) {
    const m = LON[i + 1]!;
    const a = LON[i]! * D + m * M + LON[i + 2]! * Mp + LON[i + 3]! * F;
    const e = E ** Math.abs(m);
    l += LON[i + 4]! * e * Math.sin(a);
    r += LON[i + 5]! * e * Math.cos(a);
  }
  let b =
    -2235 * Math.sin(L) +
    382 * Math.sin(A3) +
    175 * (Math.sin(A1 - F) + Math.sin(A1 + F)) +
    127 * Math.sin(L - Mp) -
    115 * Math.sin(L + Mp);
  for (let i = 0; i < LAT.length; i += 5) {
    const m = LAT[i + 1]!;
    b +=
      LAT[i + 4]! *
      E ** Math.abs(m) *
      Math.sin(LAT[i]! * D + m * M + LAT[i + 2]! * Mp + LAT[i + 3]! * F);
  }
  // Chương động theo kinh độ, giống số hạng trong sunLongitude
  const nut = -0.00478 * Math.sin(rad(125.04 - 1934.136 * T));
  return { lon: deg(L) + l / 1e6 + nut, lat: b / 1e6, km: 385000.56 + r / 1000 };
}

/** ΔT = TT − UT (giây), nội suy từ các mốc đo được và dự báo */
const DELTA_T = [
  [1900, -3],
  [1920, 21],
  [1940, 24],
  [1960, 33],
  [1970, 40],
  [1980, 51],
  [1990, 57],
  [2000, 64],
  [2010, 66],
  [2020, 69],
  [2030, 70],
  [2060, 85],
  [2100, 115],
] as const;
function deltaT(jd: number): number {
  const y = 2000 + (jd - J2000) / 365.25;
  const i = DELTA_T.findIndex(([t]) => t > y);
  if (i <= 0) return i === 0 ? DELTA_T[0][1] : DELTA_T.at(-1)![1];
  const [y0, a] = DELTA_T[i - 1]!;
  const [y1, b] = DELTA_T[i]!;
  return a + ((b - a) * (y - y0)) / (y1 - y0);
}

export interface SunMoon {
  /** Tâm Mặt Trời, Mặt Trăng trong khung gắn với Trái Đất (bán kính Trái Đất) */
  sun: Vec3;
  moon: Vec3;
  /** Hướng cực Bắc hoàng đạo (vuông góc với mặt phẳng quỹ đạo Trái Đất) */
  pole: Vec3;
}

/** `jd` theo giờ quốc tế (UT) */
export function sunMoon(jd: number): SunMoon {
  const tt = jd + deltaT(jd) / 86_400;
  const T = centuries(tt);
  const eps = rad(23.439291 - 0.0130042 * T + 0.00256 * Math.cos(rad(125.04 - 1934.136 * T)));
  const theta = rad(
    (280.46061837 +
      360.98564736629 * (jd - J2000) -
      0.00478 * Math.sin(rad(125.04 - 1934.136 * T)) * Math.cos(eps)) %
      360
  );
  const fixed = (lonDeg: number, latDeg: number, r: number): Vec3 => {
    const l = rad(lonDeg);
    const b = rad(latDeg);
    const x = Math.cos(b) * Math.cos(l);
    const y = Math.cos(b) * Math.sin(l) * Math.cos(eps) - Math.sin(b) * Math.sin(eps);
    const z = Math.cos(b) * Math.sin(l) * Math.sin(eps) + Math.sin(b) * Math.cos(eps);
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    return [(x * c + y * s) * r, (y * c - x * s) * r, z * r];
  };
  const M = rad(357.52911 + 35999.05029 * T);
  const au = 1.00014 - 0.01671 * Math.cos(M) - 0.00014 * Math.cos(2 * M);
  const m = moonPrecise(tt);
  return {
    sun: fixed(sunLongitude(tt), 0, au * AU),
    moon: fixed(m.lon, m.lat, m.km / EARTH_KM),
    pole: fixed(0, 90, 1),
  };
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: Vec3) => Math.hypot(...a);
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: Vec3): Vec3 => {
  const l = len(a);
  return [a[0] / l, a[1] / l, a[2] / l];
};

export interface Site {
  lat: number;
  lon: number;
}

/** Điểm trên mặt nước biển và hướng thiên đỉnh */
export function siteVector({ lat, lon }: Site): { at: Vec3; up: Vec3 } {
  const b = rad(lat);
  const l = rad(lon);
  const up: Vec3 = [Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b)];
  const n = 1 / Math.sqrt(Math.cos(b) ** 2 + (POLAR * Math.sin(b)) ** 2);
  return { at: [up[0] * n, up[1] * n, up[2] * n * POLAR * POLAR], up };
}

/** Phần diện tích của đĩa bán kính `a` bị đĩa bán kính `b` che, hai tâm cách nhau `d` */
export function coveredFraction(d: number, a: number, b: number): number {
  if (d >= a + b) return 0;
  if (d <= Math.abs(a - b)) return b >= a ? 1 : (b / a) ** 2;
  const u = Math.acos((d * d + a * a - b * b) / (2 * d * a));
  const v = Math.acos((d * d + b * b - a * a) / (2 * d * b));
  const area = a * a * (u - Math.sin(2 * u) / 2) + b * b * (v - Math.sin(2 * v) / 2);
  return area / (Math.PI * a * a);
}

export interface SolarView {
  /** Bán kính góc (rad) */
  sunR: number;
  moonR: number;
  /** Tâm Mặt Trăng so với tâm Mặt Trời (rad): sang phải, lên thiên đỉnh, theo mắt người quan sát */
  offset: [number, number];
  /** Phần diện tích đĩa Mặt Trời bị che, 0–1 */
  covered: number;
  /** Độ cao của Mặt Trời so với chân trời (độ, bỏ qua khúc xạ) */
  altitude: number;
  phase: 'none' | 'partial' | 'annular' | 'total';
}

/** Mặt Trời và Mặt Trăng nhìn từ một nơi trên mặt đất */
export function solarView(jd: number, site: Site): SolarView {
  const { sun, moon } = sunMoon(jd);
  const { at, up } = siteVector(site);
  const s = sub(sun, at);
  const m = sub(moon, at);
  const us = unit(s);
  const um = unit(m);
  const right = unit(cross(us, up));
  const top = cross(right, us);
  const sunR = Math.asin(SUN_R / len(s));
  const moonR = Math.asin(MOON_R / len(m));
  const offset: [number, number] = [dot(um, right), dot(um, top)];
  const d = Math.hypot(...offset);
  const facing = dot(us, um) > 0;
  const covered = facing ? coveredFraction(d, sunR, moonR) : 0;
  const phase =
    covered === 0
      ? 'none'
      : d <= moonR - sunR
        ? 'total'
        : d <= sunR - moonR
          ? 'annular'
          : 'partial';
  return { sunR, moonR, offset, covered, altitude: deg(Math.asin(dot(us, up))), phase };
}

/** Độ cao của Mặt Trăng so với chân trời (độ) */
export function moonAltitude(jd: number, site: Site): number {
  const { at, up } = siteVector(site);
  return deg(Math.asin(dot(unit(sub(sunMoon(jd).moon, at)), up)));
}

/** Nơi trục bóng Mặt Trăng chạm mặt đất; null khi trục đi trượt ra ngoài Trái Đất */
export function shadowPoint(jd: number): Site | null {
  const { sun, moon } = sunMoon(jd);
  // Trăng tròn: bóng Mặt Trăng hướng ra xa Trái Đất
  if (dot(sun, moon) < 0) return null;
  // Kéo giãn trục z để ellipsoid thành hình cầu
  const flat = (v: Vec3): Vec3 => [v[0], v[1], v[2] / POLAR];
  const o = flat(moon);
  const d = unit(flat(sub(moon, sun)));
  const b = dot(o, d);
  const disc = b * b - dot(o, o) + 1;
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  const p: Vec3 = [o[0] + d[0] * t, o[1] + d[1] * t, (o[2] + d[2] * t) * POLAR];
  return {
    lat: deg(Math.atan2(p[2], Math.hypot(p[0], p[1]) * POLAR * POLAR)),
    lon: deg(Math.atan2(p[1], p[0])),
  };
}

export interface LunarView {
  /** Tâm Mặt Trăng so với tâm bóng Trái Đất (rad): sang phải là hướng Tây trên trời, lên là hướng Bắc */
  offset: [number, number];
  moonR: number;
  /** Bán kính góc của vùng tối và vùng nửa tối */
  umbra: number;
  penumbra: number;
  /** Độ lớn: phần đường kính Mặt Trăng chìm trong vùng tối, vùng nửa tối (âm là chưa chạm) */
  umbral: number;
  penumbral: number;
  phase: 'none' | 'penumbral' | 'partial' | 'total';
}

/** Mặt Trăng và bóng Trái Đất, nhìn từ tâm Trái Đất */
export function lunarView(jd: number): LunarView {
  const { sun, moon } = sunMoon(jd);
  const axis = unit([-sun[0], -sun[1], -sun[2]]);
  const m = unit(moon);
  const right = unit(cross(axis, [0, 0, 1]));
  const top = cross(right, axis);
  const offset: [number, number] = [dot(m, right), dot(m, top)];
  const d = dot(axis, m) > 0 ? Math.hypot(...offset) : Math.PI;
  const moonR = Math.asin(MOON_R / len(moon));
  // Khí quyển làm bóng rộng ra: cộng 1% vào thị sai Mặt Trăng (quy tắc Danjon, như bảng của NASA)
  const pm = (1.01 * 0.99834) / len(moon);
  const ps = 1 / len(sun);
  const ss = SUN_R / len(sun);
  const umbra = pm + ps - ss;
  const penumbra = pm + ps + ss;
  const umbral = (umbra + moonR - d) / (2 * moonR);
  const penumbral = (penumbra + moonR - d) / (2 * moonR);
  const phase =
    umbral >= 1 ? 'total' : umbral > 0 ? 'partial' : penumbral > 0 ? 'penumbral' : 'none';
  return { offset, moonR, umbra, penumbra, umbral, penumbral, phase };
}

export type SolarType = 'total' | 'annular' | 'hybrid' | 'partial';
export type LunarType = 'total' | 'partial' | 'penumbral';

/** Một lần trăng non hoặc trăng tròn, kèm loại nhật thực / nguyệt thực nếu có */
export interface Syzygy {
  kind: 'solar' | 'lunar';
  /** Lúc thẳng hàng nhất (JD, UT) */
  jd: number;
  type: SolarType | LunarType | null;
  /** Mặt Trăng cao hay thấp hơn mặt phẳng hoàng đạo (độ) */
  latitude: number;
  /** Trục bóng cách tâm Trái Đất (nhật thực) hoặc tâm Mặt Trăng (nguyệt thực), tính bằng bán kính Trái Đất */
  gamma: number;
}

/**
 * Khoảng cách từ tâm Trái Đất tới trục bóng Mặt Trăng, và bán kính vùng tối ở mặt phẳng qua tâm: âm là bóng tối còn
 * chạm tới (toàn phần), dương là đã qua đỉnh bóng (hình khuyên)
 */
function solarGamma(jd: number) {
  const { sun, moon } = sunMoon(jd);
  const axis = unit(sub(moon, sun));
  const along = -dot(moon, axis);
  const foot: Vec3 = [
    moon[0] + axis[0] * along,
    moon[1] + axis[1] * along,
    moon[2] + axis[2] * along,
  ];
  const gap = len(sub(sun, moon));
  const near = (SUN_R - MOON_R) / gap;
  const far = (SUN_R + MOON_R) / gap;
  return {
    gamma: len(foot) * Math.sign(foot[2]),
    umbra: along * near - MOON_R,
    penumbra: along * far + MOON_R,
  };
}

function lunarGamma(jd: number) {
  const { moon } = sunMoon(jd);
  const { offset } = lunarView(jd);
  return Math.hypot(...offset) * len(moon) * Math.sign(offset[1]);
}

/** Tìm chỗ hàm một đáy nhỏ nhất trong [a, b] */
function minimize(f: (x: number) => number, a: number, b: number): number {
  for (let i = 0; i < 44; i++) {
    const x = a + (b - a) * 0.382;
    const y = b - (b - a) * 0.382;
    if (f(x) < f(y)) b = y;
    else a = x;
  }
  return (a + b) / 2;
}

const SYNODIC = 29.530588861;

/** Trăng non hoặc trăng tròn thứ k kể từ trăng non đầu năm 2000 (k nguyên: non, k + 0,5: tròn) */
function syzygy(k: number): Syzygy {
  const kind = Number.isInteger(k) ? 'solar' : 'lunar';
  const mean = 2451550.09766 + SYNODIC * k;
  const f =
    kind === 'solar'
      ? (jd: number) => Math.abs(solarGamma(jd).gamma)
      : (jd: number) => Math.abs(lunarGamma(jd));
  // Trăng thật lệch trăng trung bình tối đa khoảng 0,6 ngày
  const jd = minimize(f, mean - 0.75, mean + 0.75);
  const latitude = moonPrecise(jd).lat;
  if (kind === 'lunar') {
    const { phase } = lunarView(jd);
    return { kind, jd, latitude, gamma: lunarGamma(jd), type: phase === 'none' ? null : phase };
  }
  const { gamma, umbra, penumbra } = solarGamma(jd);
  const g = Math.abs(gamma);
  let type: SolarType | null = null;
  if (g < 0.9972) {
    const edge = 0.00464 * Math.sqrt(1 - g * g);
    type = umbra < 0 ? 'total' : umbra < edge ? 'hybrid' : 'annular';
  } else if (g < 0.9972 + Math.abs(umbra)) type = umbra < 0 ? 'total' : 'annular';
  else if (g < 0.9972 + penumbra) type = 'partial';
  return { kind, jd, latitude, gamma, type };
}

/** Mọi lần trăng non và trăng tròn của một năm (UT), theo thứ tự thời gian */
export function syzygiesOf(year: number): Syzygy[] {
  const a = julianDay(new Date(Date.UTC(year, 0, 1)));
  const b = julianDay(new Date(Date.UTC(year + 1, 0, 1)));
  const out: Syzygy[] = [];
  const first = Math.floor(((a - 2451550.1) / SYNODIC) * 2) - 2;
  for (let i = first; i < first + 32; i++) {
    const s = syzygy(i / 2);
    if (s.jd >= a && s.jd < b) out.push(s);
  }
  return out;
}

/** Khoảng thời gian (JD) mà `inside` đúng quanh `mid`, tìm trong ±`half` ngày; null nếu sai ngay tại `mid` */
export function spanAround(
  inside: (jd: number) => boolean,
  mid: number,
  half: number
): [number, number] | null {
  if (!inside(mid)) return null;
  const edge = (dir: 1 | -1) => {
    let yes = 0;
    let no = half;
    const n = 48;
    for (let i = 1; i <= n; i++) {
      if (!inside(mid + (dir * half * i) / n)) {
        yes = (half * (i - 1)) / n;
        no = (half * i) / n;
        break;
      }
      yes = no = (half * i) / n;
    }
    for (let i = 0; i < 24; i++) {
      const m = (yes + no) / 2;
      if (inside(mid + dir * m)) yes = m;
      else no = m;
    }
    return mid + dir * yes;
  };
  return [edge(-1), edge(1)];
}

/** Cả kỳ nhật thực trên toàn Trái Đất, hoặc cả kỳ nguyệt thực kể cả lúc nửa tối */
export function eclipseSpan(e: Syzygy): [number, number] {
  const inside =
    e.kind === 'solar'
      ? (jd: number) => {
          const s = solarGamma(jd);
          return Math.abs(s.gamma) < 0.9972 + s.penumbra;
        }
      : (jd: number) => lunarView(jd).penumbral > 0;
  return spanAround(inside, e.jd, 0.25) ?? [e.jd - 0.1, e.jd + 0.1];
}

export interface LocalSolar {
  /** Lúc Mặt Trời bị che nhiều nhất ở nơi này (JD) */
  max: number;
  view: SolarView;
  /** Mặt Trăng chạm và rời Mặt Trời; null nếu nơi này không thấy gì */
  partial: [number, number] | null;
  /** Toàn phần hoặc hình khuyên */
  central: [number, number] | null;
}

/** Diễn biến nhật thực ở một nơi (chưa xét Mặt Trời đã mọc hay chưa) */
export function localSolar(e: Syzygy, site: Site): LocalSolar {
  const sep = (jd: number) => {
    const v = solarView(jd, site);
    return Math.hypot(...v.offset);
  };
  const max = minimize(sep, e.jd - 0.17, e.jd + 0.17);
  const view = solarView(max, site);
  const isCentral = (jd: number) => {
    const { phase } = solarView(jd, site);
    return phase === 'total' || phase === 'annular';
  };
  return {
    max,
    view,
    partial: spanAround((jd) => solarView(jd, site).phase !== 'none', max, 0.12),
    central: spanAround(isCentral, max, 0.01),
  };
}

/** Nơi thấy nhật thực rõ nhất lúc cực đại: chỗ trục bóng chạm đất, hoặc chỗ gần trục nhất nếu chỉ có một phần */
export function greatestSite(e: Syzygy): Site {
  const hit = shadowPoint(e.jd);
  if (hit) return hit;
  const { sun, moon } = sunMoon(e.jd);
  const axis = unit(sub(moon, sun));
  const along = -dot(moon, axis);
  const p = unit([moon[0] + axis[0] * along, moon[1] + axis[1] * along, moon[2] + axis[2] * along]);
  return { lat: deg(Math.asin(p[2])), lon: deg(Math.atan2(p[1], p[0])) };
}
