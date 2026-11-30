/**
 * Quang hợp của một chiếc lá cây C3 theo mô hình Farquhar–von Caemmerer–Berry (1980).
 *
 * - Tốc độ cố định CO₂ là mức nhỏ hơn giữa hai khâu: enzyme Rubisco (thiếu CO₂) và năng lượng ánh sáng
 *   (chuỗi truyền electron); trừ đi hô hấp của lá.
 * - Hằng số Rubisco và mức phụ thuộc nhiệt độ: Bernacchi và cộng sự (2001), Plant, Cell & Environment.
 * - ĐƠN GIẢN HOÁ: CO₂ trong lá luôn bằng 70% ngoài không khí (khí khổng không đóng khi khô nóng);
 *   năng lực của lá ưa sáng và lá ưa bóng là giá trị điển hình; độ giảm ở nhiệt độ cao dùng chung một
 *   bộ tham số; hiệu quả của từng màu sáng làm tròn theo đường cong McCree (1972).
 */

export type LeafType = 'sun' | 'shade';
export type LightColor = 'white' | 'red' | 'blue' | 'green';
export type PhotoFactor = 'light' | 'co2' | 'temp';

export interface PhotoInput {
  /** Cường độ ánh sáng quang hợp (PPFD), µmol photon/m²/s */
  light: number;
  /** CO₂ trong không khí, ppm */
  co2: number;
  /** Nhiệt độ lá, °C */
  temp: number;
  color: LightColor;
  leaf: LeafType;
}

export const PHOTO_RANGE: Readonly<
  Record<PhotoFactor, { min: number; max: number; step: number }>
> = {
  light: { min: 0, max: 2000, step: 10 },
  co2: { min: 50, max: 1500, step: 10 },
  temp: { min: 5, max: 45, step: 1 },
};
export const PHOTO_FACTORS: readonly PhotoFactor[] = ['light', 'co2', 'temp'];
export const LIGHT_COLORS: readonly LightColor[] = ['white', 'red', 'blue', 'green'];
export const PHOTO_DEFAULT: PhotoInput = {
  light: 400,
  co2: 420,
  temp: 25,
  color: 'white',
  leaf: 'sun',
};

/** Hiệu quả của mỗi photon so với ánh sáng đỏ (làm tròn) */
export const COLOR_YIELD: Readonly<Record<LightColor, number>> = {
  red: 1,
  white: 0.85,
  green: 0.75,
  blue: 0.7,
};

/** Năng lực ở 25 °C, µmol/m²/s */
const LEAVES: Readonly<Record<LeafType, { vcmax: number; jmax: number; rd: number }>> = {
  sun: { vcmax: 80, jmax: 140, rd: 1.1 },
  shade: { vcmax: 25, jmax: 48, rd: 0.35 },
};

const R = 8.314;
const T25 = 298.15;
const O2 = 210; // mmol/mol
const CI_RATIO = 0.7;
/** Phần photon (đỏ) đi vào chuỗi truyền electron, và độ cong của đường đáp ứng */
const ALPHA = 0.36;
const THETA = 0.7;

const arrhenius = (ea: number, tk: number) => Math.exp((ea * (tk - T25)) / (T25 * R * tk));
/** Arrhenius có giảm ở nhiệt độ cao vì enzyme và màng hỏng dần */
function peaked(ea: number, tk: number) {
  const hd = 200_000;
  const ds = 645;
  const f = (t: number) => 1 + Math.exp((t * ds - hd) / (R * t));
  return (arrhenius(ea, tk) * f(T25)) / f(tk);
}

export interface PhotoResult {
  /** CO₂ lá lấy vào trừ CO₂ lá thải ra, µmol/m²/s; âm: lá đang thải nhiều hơn lấy */
  net: number;
  /** CO₂ thải ra do hô hấp */
  respiration: number;
  /** Khâu đang chậm nhất */
  bottleneck: 'rubisco' | 'electron';
}

export function photosynthesis({ light, co2, temp, color, leaf }: PhotoInput): PhotoResult {
  const tk = temp + 273.15;
  const cap = LEAVES[leaf];
  const vcmax = cap.vcmax * peaked(65_330, tk);
  const jmax = cap.jmax * peaked(43_540, tk);
  const respiration = cap.rd * arrhenius(46_390, tk);
  const kc = 404.9 * arrhenius(79_430, tk);
  const ko = 278.4 * arrhenius(36_380, tk);
  const gamma = 42.75 * arrhenius(37_830, tk);
  const ci = co2 * CI_RATIO;

  const i = ALPHA * COLOR_YIELD[color] * light;
  const j = (i + jmax - Math.sqrt((i + jmax) ** 2 - 4 * THETA * i * jmax)) / (2 * THETA);
  const rubisco = (vcmax * (ci - gamma)) / (ci + kc * (1 + O2 / ko));
  const electron = (j * (ci - gamma)) / (4 * ci + 8 * gamma);
  // Dưới điểm bù CO₂ (ci < gamma) hai mức đều âm: khâu chậm hơn là mức gần 0 hơn
  const bottleneck = Math.abs(rubisco) < Math.abs(electron) ? 'rubisco' : 'electron';
  const gross = bottleneck === 'rubisco' ? rubisco : electron;
  return { net: gross - respiration, respiration, bottleneck };
}

/** Đáp ứng khi chỉ đổi một yếu tố, các yếu tố khác giữ nguyên */
export function photoCurve(input: PhotoInput, factor: PhotoFactor, points = 80) {
  const { min, max } = PHOTO_RANGE[factor];
  return Array.from({ length: points + 1 }, (_, k) => {
    const value = min + ((max - min) * k) / points;
    return { value, net: photosynthesis({ ...input, [factor]: value }).net };
  });
}

/**
 * Yếu tố đáng chỉnh nhất: thử đổi từng yếu tố một bước vừa phải (ánh sáng +25%, ít nhất 20; CO₂ +25%, ít nhất 80;
 * nhiệt độ ±4 °C) rồi xem cái nào làm quang hợp tăng nhiều nhất. `null`: không cái nào giúp đáng kể.
 */
export function limitingFactor(
  input: PhotoInput
): { factor: PhotoFactor; direction: 1 | -1; gain: number } | null {
  const now = photosynthesis(input).net;
  const clamp = (f: PhotoFactor, v: number) =>
    Math.min(PHOTO_RANGE[f].max, Math.max(PHOTO_RANGE[f].min, v));
  const tries = [
    { factor: 'light', direction: 1, value: input.light + Math.max(20, input.light * 0.25) },
    { factor: 'co2', direction: 1, value: input.co2 + Math.max(80, input.co2 * 0.25) },
    { factor: 'temp', direction: 1, value: input.temp + 4 },
    { factor: 'temp', direction: -1, value: input.temp - 4 },
  ] as const;
  const best = tries
    .map(({ factor, direction, value }) => ({
      factor,
      direction,
      gain: photosynthesis({ ...input, [factor]: clamp(factor, value) }).net - now,
    }))
    .sort((a, b) => b.gain - a.gain)[0]!;
  return best.gain > 0.1 ? best : null;
}

/** Điểm bù ánh sáng: mức sáng nhỏ nhất để lá không lỗ; `null` nếu sáng mấy cũng không đủ */
export function lightCompensation(input: Omit<PhotoInput, 'light'>): number | null {
  const net = (light: number) => photosynthesis({ ...input, light }).net;
  const { max } = PHOTO_RANGE.light;
  if (net(max) < 0) return null;
  let lo = 0;
  let hi: number = max;
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    if (net(mid) < 0) lo = mid;
    else hi = mid;
  }
  return hi;
}
