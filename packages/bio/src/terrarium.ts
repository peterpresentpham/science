/**
 * Bình cây (terrarium): mô phỏng CO₂, nước và nhiệt trong bình 5 lít, và kiểm cây có hợp nhau không.
 *
 * MÔ HÌNH ĐƠN GIẢN HOÁ để thấy xu hướng, không phải số đo:
 * - Không khí trộn đều. Lá quang hợp theo mô hình ở `photosynthesis.ts` (lá ưa bóng, ánh sáng trắng);
 *   vi sinh vật trong đất thải CO₂ với tốc độ cố định. Đèn sáng 12 giờ, tắt 12 giờ.
 * - Nước bay hơi khi mặt đất và lá ẩm hơn không khí. Phần hơi vượt mức bão hoà ở nhiệt độ thành bình đọng
 *   thành giọt rồi chảy dần về đất. Mật độ hơi bão hoà tính theo công thức Magnus.
 * - Độ kín quyết định tốc độ trao đổi khí với phòng. Ánh sáng mạnh làm bình nóng lên; bình càng kín càng
 *   nóng. Các hệ số trao đổi khí, bay hơi, chảy giọt và nóng lên là ước lượng.
 */
import { photosynthesis } from './photosynthesis';
import type { Plant } from './plants';

export type Lid = 'sealed' | 'ajar' | 'open';
export const LIDS: readonly Lid[] = ['sealed', 'ajar', 'open'];

export interface JarInput {
  lid: Lid;
  /** Ánh sáng lúc đèn bật (PPFD), µmol/m²/s */
  light: number;
  /** Tổng diện tích lá, cm² */
  leafCm2: number;
  /** Nước trong đất lúc đầu, mL */
  waterMl: number;
}
export const JAR_RANGE = {
  light: { min: 0, max: 1500, step: 10 },
  leafCm2: { min: 20, max: 500, step: 10 },
  waterMl: { min: 10, max: 200, step: 5 },
} as const;
export const JAR_DEFAULT: JarInput = { lid: 'sealed', light: 80, leafCm2: 120, waterMl: 80 };

const ROOM = { co2: 420, temp: 24, humidity: 0.55 };
const VOLUME_M3 = 0.005;
const SOIL_M2 = 0.015;
/** CO₂ đất thải ra, µmol/m²/s */
const SOIL_RESPIRATION = 0.5;
/** Lượng mol không khí trong bình; 1 ppm = chừng này µmol */
const AIR_MOL = (101_325 * VOLUME_M3) / (8.314 * (273.15 + ROOM.temp));
/** Số lần thay hết khí mỗi giờ */
const EXCHANGE: Readonly<Record<Lid, number>> = { sealed: 0.002, ajar: 1, open: 8 };
/** Nóng hơn phòng bao nhiêu °C trên mỗi µmol/m²/s ánh sáng */
const HEATING: Readonly<Record<Lid, number>> = { sealed: 0.014, ajar: 0.009, open: 0.004 };
/** Độ dẫn hơi nước của mặt đất và lá, m/s */
const VAPOUR_CONDUCTANCE = 0.0008;
const DRIP_PER_HOUR = 0.15;
const STEP_S = 30;

/** Mật độ hơi nước bão hoà, g/m³ */
export function saturationVapour(tempC: number) {
  const hPa = 6.112 * Math.exp((17.62 * tempC) / (243.12 + tempC));
  return (hPa * 216.7) / (273.15 + tempC);
}

export interface JarPoint {
  hour: number;
  co2: number;
  temp: number;
  /** Độ ẩm tương đối, 0–1 */
  humidity: number;
  /** Nước trong đất và nước đọng trên kính, mL */
  soil: number;
  glass: number;
}

/** Trạng thái trong bình mỗi giờ; giờ 0 là lúc đèn bật */
export function simulateJar({ lid, light, leafCm2, waterMl }: JarInput, days = 7): JarPoint[] {
  const leafM2 = leafCm2 / 10_000;
  const perStep = (perHour: number) => 1 - Math.exp((-perHour * STEP_S) / 3600);
  const swap = perStep(EXCHANGE[lid]);
  const drip = perStep(DRIP_PER_HOUR);
  const roomVapour = saturationVapour(ROOM.temp) * ROOM.humidity * VOLUME_M3;
  let co2 = ROOM.co2;
  let vapour = roomVapour;
  let soil = waterMl;
  let glass = 0;
  const points: JarPoint[] = [];
  const steps = (days * 24 * 3600) / STEP_S;
  for (let k = 0; k <= steps; k++) {
    const hour = (k * STEP_S) / 3600;
    const on = hour % 24 < 12 ? light : 0;
    const temp = ROOM.temp + on * HEATING[lid];
    const inside = saturationVapour(temp) * VOLUME_M3;
    if (k % (3600 / STEP_S) === 0)
      points.push({ hour, co2, temp, humidity: Math.min(1, vapour / inside), soil, glass });

    const { net } = photosynthesis({ light: on, co2, temp, color: 'white', leaf: 'shade' });
    co2 += ((SOIL_RESPIRATION * SOIL_M2 - net * leafM2) * STEP_S) / AIR_MOL;
    co2 = Math.max(0, co2 + (ROOM.co2 - co2) * swap);

    const deficit = Math.max(0, inside - vapour) / VOLUME_M3;
    const evaporated = Math.min(
      soil,
      inside - Math.min(vapour, inside),
      VAPOUR_CONDUCTANCE * (SOIL_M2 + leafM2) * deficit * STEP_S
    );
    soil -= evaporated;
    vapour += evaporated + (roomVapour - vapour) * swap;
    // Thành bình mát hơn không khí bên trong: lấy giữa nhiệt độ phòng và trong bình
    const wall = saturationVapour((temp + ROOM.temp) / 2) * VOLUME_M3;
    const dew = Math.max(0, vapour - wall);
    vapour -= dew;
    const back = glass * drip;
    glass += dew - back;
    soil += back;
  }
  return points;
}

export type JarAdvice = 'hot' | 'dark' | 'drying' | 'balanced';

/** Nhận xét chính về bình (có thể nhiều hơn một) */
export function jarAdvice(input: JarInput, points: readonly JarPoint[]): JarAdvice[] {
  const out: JarAdvice[] = [];
  if (Math.max(...points.map((p) => p.temp)) > 32) out.push('hot');
  const { net } = photosynthesis({
    light: input.light,
    co2: ROOM.co2,
    temp: ROOM.temp,
    color: 'white',
    leaf: 'shade',
  });
  // Ban ngày phải bù được cả hô hấp 12 giờ đêm
  const night = photosynthesis({
    light: 0,
    co2: ROOM.co2,
    temp: ROOM.temp,
    color: 'white',
    leaf: 'shade',
  });
  if (net + night.net <= 0) out.push('dark');
  const last = points[points.length - 1]!;
  if (last.soil + last.glass < input.waterMl * 0.7) out.push('drying');
  return out.length ? out : ['balanced'];
}

export type JarKind = 'closed' | 'open';
export type JarIssue =
  | { type: 'unsuitable'; slug: string }
  | { type: 'tooHumid'; slug: string }
  | { type: 'light' }
  | { type: 'water' };

const LIGHT_LEVEL = { low: 0, medium: 1, bright: 2, sun: 3 } as const;
const WATER_LEVEL = { dry: 0, topsoil: 1, moist: 2 } as const;

/**
 * Những chỗ chưa hợp khi trồng chung. `unsuitable`: cây chỉ nên trồng chậu; `tooHumid`: cây hợp bình
 * hở, không hợp bình kín; `light`, `water`: nhu cầu các cây lệch nhau quá một bậc.
 */
export function checkJar(kind: JarKind, plants: readonly Plant[]): JarIssue[] {
  const issues: JarIssue[] = [];
  for (const p of plants) {
    if (p.terrarium === 'none') issues.push({ type: 'unsuitable', slug: p.slug });
    else if (kind === 'closed' && p.terrarium === 'open')
      issues.push({ type: 'tooHumid', slug: p.slug });
  }
  const spread = (levels: number[]) => Math.max(...levels) - Math.min(...levels);
  if (plants.length > 1) {
    if (spread(plants.map((p) => LIGHT_LEVEL[p.light])) > 1) issues.push({ type: 'light' });
    if (spread(plants.map((p) => WATER_LEVEL[p.dryness])) > 1) issues.push({ type: 'water' });
  }
  return issues;
}
