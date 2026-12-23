import type { Vec3 } from './planets';
import { rad } from './time';

/**
 * Các điểm nổi bật của Dải Ngân Hà và vùng lân cận.
 * Toạ độ thiên hà (kinh độ l, vĩ độ b) và khoảng cách từ Mặt Trời theo SIMBAD, Harris (1996), HYG; khoảng
 * cách tới tâm 8,18 kpc theo GRAVITY Collaboration (2019).
 *
 * Khung toạ độ (kpc): gốc ở tâm thiên hà, x sang phải, y về cực Bắc thiên hà, z từ tâm về phía Mặt Trời.
 * Nhìn từ trên xuống thì trùng với hình minh hoạ eso1339g, Mặt Trời ở dưới tâm.
 */
export const SUN_TO_CENTER_KPC = 8.18;
export const LY_PER_KPC = 3261.56;
/** Hình minh hoạ rộng bao nhiêu kpc: Mặt Trời nằm dưới tâm 19,1% bề rộng hình */
export const GALAXY_MAP_KPC = SUN_TO_CENTER_KPC / 0.191;

export type GalaxyKind = 'structure' | 'nebula' | 'cluster' | 'star' | 'blackhole' | 'galaxy';
export const GALAXY_KINDS: readonly GalaxyKind[] = [
  'structure',
  'blackhole',
  'nebula',
  'cluster',
  'star',
  'galaxy',
];

/** l, b (độ), khoảng cách từ Mặt Trời (kpc) → vị trí trong khung ở trên */
export function galacticPosition(l: number, b: number, kpc: number): Vec3 {
  const c = Math.cos(rad(b)) * kpc;
  return [-c * Math.sin(rad(l)), Math.sin(rad(b)) * kpc, SUN_TO_CENTER_KPC - c * Math.cos(rad(l))];
}

// Thứ tự cũng là độ ưu tiên khi các nhãn chồng nhau
// [loại, l, b, kpc, bề ngang (năm ánh sáng, null: không nêu)]
const ROWS = {
  sun: ['star', 0, 0, 0, null],
  sgrA: ['blackhole', 359.944, -0.046, SUN_TO_CENTER_KPC, null],
  orion: ['nebula', 209.01, -19.38, 0.412, 24],
  carina: ['nebula', 287.6, -0.63, 2.35, 300],
  eagle: ['nebula', 16.95, 0.8, 1.74, 70],
  crab: ['nebula', 184.56, -5.78, 2, 11],
  omegaCen: ['cluster', 309.1, 14.97, 5.43, 150],
  pleiades: ['cluster', 166.57, -23.52, 0.136, 16],
  lmc: ['galaxy', 280.47, -32.89, 49.6, 32_000],
  smc: ['galaxy', 302.8, -44.3, 62.4, 19_000],
  andromeda: ['galaxy', 121.17, -21.57, 765, 152_000],
  cygX1: ['blackhole', 71.33, 3.07, 2.22, null],
  casA: ['nebula', 111.73, -2.13, 3.4, 10],
  betelgeuse: ['star', 199.79, -8.96, 0.1527, null],
  m13: ['cluster', 59.01, 40.91, 7.1, 145],
  lagoon: ['nebula', 5.97, -1.17, 1.25, 100],
  doubleCluster: ['cluster', 134.9, -3.7, 2.3, null],
  gaiaBH1: ['blackhole', 22.63, 18.05, 0.48, null],
  ring: ['nebula', 63.17, 13.98, 0.79, 1.3],
  helix: ['nebula', 36.16, -57.12, 0.2, 3],
  sgrDwarf: ['galaxy', 5.57, -14.17, 26.5, 10_000],
  sirius: ['star', 227.23, -8.89, 0.00264, null],
  alphaCen: ['star', 315.73, -0.68, 0.00134, null],
  polaris: ['star', 123.28, 26.46, 0.1326, null],
  vega: ['star', 67.45, 19.24, 0.00768, null],
  trappist1: ['star', 69.71, -56.64, 0.01243, null],
} as const satisfies Record<string, readonly [GalaxyKind, number, number, number, number | null]>;

/**
 * Cấu trúc lớn: điểm đặt nhãn đo trên hình có chú thích eso1339e (phần nghìn bề rộng hình, gốc ở tâm).
 */
const STRUCTURES = {
  bar: [52, -48],
  scutumCentaurus: [193, -100],
  perseus: [-117, 208],
  sagittarius: [-158, -70],
  norma: [118, -58],
  outer: [-222, 175],
  orionSpur: [35, 214],
} as const;

export type GalaxyPlaceId = keyof typeof ROWS | keyof typeof STRUCTURES;

export interface GalaxyPlace {
  id: GalaxyPlaceId;
  kind: GalaxyKind;
  /** Vị trí (kpc) */
  position: Vec3;
  /** Khoảng cách từ Mặt Trời (kpc) */
  distance: number;
  sizeLy: number | null;
}

const fromSun = ([x, y, z]: Vec3) => Math.hypot(x, y, z - SUN_TO_CENTER_KPC);

export const GALAXY_PLACES: readonly GalaxyPlace[] = [
  ...Object.entries(ROWS)
    .slice(0, 2)
    .map((e) => place(e)),
  ...Object.entries(STRUCTURES).map(([id, [px, pz]]): GalaxyPlace => {
    const position: Vec3 = [(px / 1000) * GALAXY_MAP_KPC, 0, (pz / 1000) * GALAXY_MAP_KPC];
    return {
      id: id as GalaxyPlaceId,
      kind: 'structure',
      position,
      distance: fromSun(position),
      sizeLy: null,
    };
  }),
  ...Object.entries(ROWS)
    .slice(2)
    .map((e) => place(e)),
];

function place([id, [kind, l, b, kpc, sizeLy]]: [
  string,
  readonly [GalaxyKind, number, number, number, number | null],
]): GalaxyPlace {
  return {
    id: id as GalaxyPlaceId,
    kind,
    position: galacticPosition(l, b, kpc),
    distance: kpc,
    sizeLy,
  };
}

/** Khoảng cách tới tâm thiên hà (kpc) */
export const distanceToCenter = (p: GalaxyPlace) => Math.hypot(...p.position);
