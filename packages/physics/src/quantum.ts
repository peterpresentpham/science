/**
 * Ba mô hình lượng tử có công thức chính xác: hai khe, hạt trong hộp một chiều, rào thế chữ nhật.
 * Hằng số theo CODATA; khối lượng electron dùng cho hộp và rào thế.
 */

/** hc, eV·nm */
const HC = 1239.842;
/** h²/(8mₑ), eV·nm²: năng lượng mức 1 của electron trong hộp dài 1 nm */
const BOX = 0.37603;
/** √(2mₑ)/ħ, 1/(nm·√eV) */
const K = 5.123167;

const sinc = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x);

// --- Hai khe -----------------------------------------------------------------------------------

/** both: mở hai khe; one: mở một khe; watched: mở hai khe và ghi lại hạt đi qua khe nào */
export type SlitMode = 'both' | 'one' | 'watched';
export const SLIT_MODES: readonly SlitMode[] = ['both', 'one', 'watched'];

export interface SlitSetup {
  /** Bước sóng, nm */
  wavelength: number;
  /** Khoảng cách giữa tâm hai khe, µm */
  separation: number;
}
export const SLIT_RANGE = {
  wavelength: { min: 400, max: 700, step: 10 },
  separation: { min: 40, max: 200, step: 5 },
} as const;
export const SLIT_DEFAULT: SlitSetup = { wavelength: 550, separation: 100 };
/** Bề rộng mỗi khe (µm), khoảng cách tới màn (m), nửa bề rộng vùng màn đang xem (mm) */
export const SLIT_WIDTH_UM = 20;
export const SCREEN_M = 1;
export const SCREEN_HALF_MM = 25;

/** Khoảng cách giữa hai vân sáng cạnh nhau trên màn, mm */
export const fringeSpacing = ({ wavelength, separation }: SlitSetup) =>
  (wavelength * SCREEN_M) / separation;

/** Xác suất tương đối (0–1) để hạt rơi vào vị trí x (mm) trên màn. Gần đúng góc nhỏ. */
export function slitPattern(setup: SlitSetup, mode: SlitMode, xMm: number): number {
  // x/(λL): mm/(nm·m) = 10⁶ /m; nhân µm (10⁻⁶ m) thì các luỹ thừa triệt tiêu
  const phase = (Math.PI * xMm) / (setup.wavelength * SCREEN_M);
  const envelope = sinc(phase * SLIT_WIDTH_UM) ** 2;
  return mode === 'both' ? envelope * Math.cos(phase * setup.separation) ** 2 : envelope;
}

/** Chọn ngẫu nhiên một vị trí trên màn theo xác suất ở trên */
export function sampleHit(setup: SlitSetup, mode: SlitMode, random: () => number): number {
  for (;;) {
    const x = (random() * 2 - 1) * SCREEN_HALF_MM;
    if (random() < slitPattern(setup, mode, x)) return x;
  }
}

// --- Hạt trong hộp -----------------------------------------------------------------------------

/** Năng lượng mức n của electron trong hộp dài `lengthNm`, eV */
export const boxEnergy = (n: number, lengthNm: number) => (BOX * n * n) / lengthNm ** 2;

/** Xác suất trên một đơn vị chiều dài tại u = x/L, nhân với L (trung bình bằng 1) */
export const boxDensity = (n: number, u: number) => 2 * Math.sin(n * Math.PI * u) ** 2;

/** Bước sóng ánh sáng (nm) có năng lượng đúng bằng chênh lệch hai mức */
export const boxWavelength = (from: number, to: number, lengthNm: number) =>
  HC / Math.abs(boxEnergy(from, lengthNm) - boxEnergy(to, lengthNm));

// --- Xuyên hầm ---------------------------------------------------------------------------------

/** Xác suất electron năng lượng E (eV) đi qua rào cao V (eV), rộng `widthNm` */
export function tunnelProbability(energy: number, barrier: number, widthNm: number): number {
  const diff = barrier - energy;
  if (Math.abs(diff) < 1e-9) return 1 / (1 + (K * K * barrier * widthNm ** 2) / 4);
  const ka = K * Math.sqrt(Math.abs(diff)) * widthNm;
  const wave = diff > 0 ? Math.sinh(ka) : Math.sin(ka);
  return 1 / (1 + (barrier ** 2 * wave ** 2) / (4 * energy * Math.abs(diff)));
}
