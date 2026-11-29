import { deg, norm360, rad } from './time';

/**
 * Tuế sai: trục Trái Đất vẽ một vòng nón chậm, điểm xuân phân lùi dần dọc hoàng đạo khoảng 50,29″ mỗi
 * năm (một vòng ≈ 25.770 năm). Tính tuyến tính, đủ chính xác cho vài nghìn năm quanh hiện tại.
 */
export const PRECESSION_DEG_PER_YEAR = 50.29 / 3600;
export const PRECESSION_PERIOD_YEARS = 360 / PRECESSION_DEG_PER_YEAR;

/** Điểm xuân phân đã lùi bao nhiêu độ kể từ năm 2000 (âm nếu trước 2000) */
export const precessionSince2000 = (year: number) => (year - 2000) * PRECESSION_DEG_PER_YEAR;

/** Kinh độ hoàng đạo của ngày đó → kinh độ hoàng đạo J2000 (khung của bản đồ sao) */
export const toJ2000 = (lonOfDate: number, year: number) =>
  norm360(lonOfDate - precessionSince2000(year));

/** Kinh độ J2000 của điểm xuân phân năm `year` (năm thiên văn: 1 TCN = 0) */
export const equinoxAt = (year: number) => toJ2000(0, year);

/** Độ nghiêng trục Trái Đất (độ), công thức Laskar (1986), dùng được trong ±10.000 năm */
export function obliquity(year: number): number {
  const t = (year - 2000) / 10000;
  const c = [84381.448, -4680.93, -1.55, 1999.25, -51.38, -249.67, -39.05, 7.12, 27.87, 5.79, 2.45];
  const sec = c.reduceRight((acc, k) => acc * t + k, 0);
  return sec / 3600;
}

/**
 * Cực Bắc thiên cầu năm `year` trong toạ độ hoàng đạo J2000: ở vĩ độ 90° − ε, kinh độ 90° (của
 * ngày đó) lùi theo tuế sai. Bỏ qua chuyển động nhỏ của chính mặt phẳng hoàng đạo.
 */
export function northPoleAt(year: number): { lon: number; lat: number } {
  return { lon: toJ2000(90, year), lat: 90 - obliquity(year) };
}

/** Khoảng cách góc (độ) giữa hai điểm (kinh độ, vĩ độ) */
export function separation(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const c =
    Math.sin(rad(lat1)) * Math.sin(rad(lat2)) +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.cos(rad(lon1 - lon2));
  return deg(Math.acos(Math.min(1, Math.max(-1, c))));
}
