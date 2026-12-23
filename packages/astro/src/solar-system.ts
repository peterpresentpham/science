import { moonPosition } from './moon';
import { ORBITER_IDS, type OrbiterId, orbitPoint, orbitState, type Vec3 } from './planets';
import { deg, J2000, rad } from './time';

/**
 * Các thiên thể của trang Hệ Mặt Trời: kích thước, tự quay, hướng trục và vị trí vệ tinh.
 * - Số đo vật lý: NASA Planetary Fact Sheet (bán kính trung bình, chu kỳ tự quay theo sao; âm = quay ngược).
 * - Cực Bắc và kinh tuyến gốc: báo cáo IAU WGCCRE 2015 (bỏ các số hạng tuần hoàn nhỏ).
 */
export const SATELLITE_IDS = [
  'moon',
  'io',
  'europa',
  'ganymede',
  'callisto',
  'enceladus',
  'titan',
  'iapetus',
  'charon',
] as const;
export type SatelliteId = (typeof SATELLITE_IDS)[number];
export type SolarBodyId = 'sun' | OrbiterId | SatelliteId;

export const SOLAR_BODY_IDS: readonly SolarBodyId[] = ['sun', ...ORBITER_IDS, ...SATELLITE_IDS];

export const AU_KM = 149_597_870.7;
const LIGHT_KM_S = 299_792.458;

export interface SolarBody {
  id: SolarBodyId;
  /** Thiên thể mà nó quay quanh; null với Mặt Trời */
  parent: SolarBodyId | null;
  radiusKm: number;
  /** Độ dẹt (xích đạo − cực) / xích đạo */
  flattening: number;
  /** Chu kỳ tự quay theo sao (giờ); âm = quay ngược */
  rotationHours: number;
  /** Chu kỳ quỹ đạo (ngày); null với Mặt Trời */
  orbitDays: number | null;
  /** Khoảng cách trung bình tới thiên thể mẹ (km); null với Mặt Trời */
  distanceKm: number | null;
  /** Nghiêng trục so với quỹ đạo (độ); trên 90° là quay ngược */
  tiltDeg: number;
  /** Gia tốc trọng trường ở bề mặt (hoặc ở mức 1 bar), m/s² */
  gravity: number;
  /** Cực Bắc IAU: xích kinh, xích vĩ (độ, J2000) */
  pole: readonly [number, number];
  /** Góc kinh tuyến gốc lúc J2000 (độ) và tốc độ (độ/ngày) */
  w: readonly [number, number];
}

type Row = [
  parent: SolarBodyId | null,
  radiusKm: number,
  flattening: number,
  rotationHours: number,
  orbitDays: number | null,
  distanceKm: number | null,
  tiltDeg: number,
  gravity: number,
  ra: number,
  dec: number,
  w0: number,
  w1: number,
];

// prettier-ignore
const ROWS: Record<SolarBodyId, Row> = {
  sun:      [null, 695_700, 0, 609.12, null, null, 7.25, 274, 286.13, 63.87, 84.176, 14.1844],
  mercury:  ['sun', 2439.7, 0, 1407.6, 87.969, 57.909e6, 0.034, 3.7, 281.0103, 61.4155, 329.5988, 6.1385108],
  venus:    ['sun', 6051.8, 0, -5832.5, 224.701, 108.21e6, 177.36, 8.87, 272.76, 67.16, 160.2, -1.4813688],
  earth:    ['sun', 6371, 0.00335, 23.9345, 365.256, 149.598e6, 23.44, 9.82, 0, 90, 190.147, 360.9856235],
  mars:     ['sun', 3389.5, 0.00589, 24.6229, 686.98, 227.956e6, 25.19, 3.73, 317.681, 52.887, 176.049, 350.891982],
  jupiter:  ['sun', 69_911, 0.06487, 9.925, 4332.589, 778.479e6, 3.13, 24.79, 268.057, 64.495, 284.95, 870.536],
  saturn:   ['sun', 58_232, 0.09796, 10.656, 10_759.22, 1432.041e6, 26.73, 10.44, 40.589, 83.537, 38.9, 810.7939024],
  uranus:   ['sun', 25_362, 0.02293, -17.24, 30_685.4, 2867.043e6, 97.77, 8.87, 257.311, -15.175, 203.81, -501.1600928],
  neptune:  ['sun', 24_622, 0.01708, 16.11, 60_189, 4514.953e6, 28.32, 11.15, 299.36, 43.46, 249.978, 541.1397757],
  pluto:    ['sun', 1188.3, 0, -153.2928, 90_560, 5906.38e6, 119.51, 0.62, 132.993, -6.163, 302.695, 56.3625225],
  moon:     ['earth', 1737.4, 0, 655.72, 27.3217, 384_400, 6.68, 1.62, 269.9949, 66.5392, 38.3213, 13.17635815],
  io:       ['jupiter', 1821.6, 0, 42.459, 1.769, 421_800, 0, 1.8, 268.05, 64.5, 200.39, 203.4889538],
  europa:   ['jupiter', 1560.8, 0, 85.228, 3.551, 671_100, 0.1, 1.31, 268.08, 64.51, 36.022, 101.3747235],
  ganymede: ['jupiter', 2631.2, 0, 171.709, 7.155, 1_070_400, 0.2, 1.43, 268.2, 64.57, 44.064, 50.3176081],
  callisto: ['jupiter', 2410.3, 0, 400.536, 16.689, 1_882_700, 0, 1.24, 268.72, 64.83, 259.51, 21.5710715],
  titan:    ['saturn', 2574.7, 0, 382.68, 15.945, 1_221_870, 0, 1.35, 39.4827, 83.4279, 186.5855, 22.5769768],
  enceladus: ['saturn', 252.1, 0, 32.885, 1.3702, 238_020, 0, 0.11, 40.66, 83.52, 6.32, 262.7318996],
  iapetus:  ['saturn', 734.5, 0, 1903.7, 79.3215, 3_560_820, 0, 0.22, 318.16, 75.03, 355.2, 4.5379572],
  charon:   ['pluto', 606, 0, 153.2928, 6.3872, 19_591, 0, 0.29, 132.993, -6.163, 122.695, 56.3625225],
};

export const SOLAR_BODIES = Object.fromEntries(
  SOLAR_BODY_IDS.map((id) => {
    const [
      parent,
      radiusKm,
      flattening,
      rotationHours,
      orbitDays,
      distanceKm,
      tiltDeg,
      gravity,
      ra,
      dec,
      w0,
      w1,
    ] = ROWS[id];
    return [
      id,
      {
        id,
        parent,
        radiusKm,
        flattening,
        rotationHours,
        orbitDays,
        distanceKm,
        tiltDeg,
        gravity,
        pole: [ra, dec],
        w: [w0, w1],
      },
    ];
  })
) as unknown as Record<SolarBodyId, SolarBody>;

/** Độ nghiêng hoàng đạo J2000 */
const EPS = rad(23.4392911);
/** Vector xích đạo J2000 → hoàng đạo J2000 */
const toEcliptic = ([x, y, z]: Vec3): Vec3 => [
  x,
  y * Math.cos(EPS) + z * Math.sin(EPS),
  -y * Math.sin(EPS) + z * Math.cos(EPS),
];

/** Hướng (hoàng đạo J2000, dài 1) của cực Bắc và của kinh tuyến gốc trên xích đạo thiên thể */
export function bodyAxes(id: SolarBodyId, jd: number): { pole: Vec3; meridian: Vec3 } {
  const { pole, w } = SOLAR_BODIES[id];
  const a = rad(pole[0]);
  const d = rad(pole[1]);
  const W = rad((w[0] + w[1] * (jd - J2000)) % 360);
  // Nút lên của xích đạo thiên thể trên xích đạo J2000, và hướng vuông góc với nó trong mặt xích đạo thiên thể
  const n: Vec3 = [-Math.sin(a), Math.cos(a), 0];
  const m: Vec3 = [-Math.sin(d) * Math.cos(a), -Math.sin(d) * Math.sin(a), Math.cos(d)];
  const c = Math.cos(W);
  const s = Math.sin(W);
  return {
    pole: toEcliptic([Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]),
    meridian: toEcliptic([n[0] * c + m[0] * s, n[1] * c + m[1] * s, n[2] * c + m[2] * s]),
  };
}

/**
 * Hướng (dài 1) từ hành tinh mẹ tới vệ tinh. Các vệ tinh này đều khoá thuỷ triều: kinh tuyến gốc luôn quay về
 * hành tinh mẹ, nên hướng ra vệ tinh là ngược với kinh tuyến gốc (bỏ qua tâm sai nhỏ). Riêng Mặt Trăng dùng
 * công thức của Meeus để pha đúng ngày.
 */
export function satelliteDirection(id: SatelliteId, jd: number): Vec3 {
  if (id === 'moon') {
    const { lon, lat } = moonPosition(jd);
    const c = Math.cos(rad(lat));
    return [c * Math.cos(rad(lon)), c * Math.sin(rad(lon)), Math.sin(rad(lat))];
  }
  const [x, y, z] = bodyAxes(id, jd).meridian;
  return [-x, -y, -z];
}

/** Khoảng cách tới Mặt Trời lúc này (AU); vệ tinh lấy theo hành tinh mẹ */
export function solarDistance(id: SolarBodyId, jd: number): number {
  if (id === 'sun') return 0;
  const { parent } = SOLAR_BODIES[id];
  const planet = (parent === 'sun' ? id : parent) as OrbiterId;
  return Math.hypot(...orbitPoint(orbitState(planet, jd)));
}

/** Thời gian ánh sáng đi hết quãng đường (phút) */
export const lightMinutes = (au: number) => (au * AU_KM) / LIGHT_KM_S / 60;

/** Kinh độ nhật tâm (độ, hoàng đạo J2000) */
export function heliocentricLongitude(id: OrbiterId, jd: number): number {
  const [x, y] = orbitPoint(orbitState(id, jd));
  return (deg(Math.atan2(y, x)) + 360) % 360;
}
