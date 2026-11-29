/** Thời gian thiên văn: ngày Julius (JD) và số thế kỷ Julius kể từ J2000.0. */

export const J2000 = 2451545.0;
const DAY_MS = 86_400_000;

/** JD từ một thời điểm (UTC) */
export function julianDay(date: Date): number {
  return date.getTime() / DAY_MS + 2440587.5;
}

/** JD lúc 12:00 UTC của ngày dương lịch y-m-d (lịch Gregory, tháng 1–12) */
export function julianDayOf(y: number, m: number, d: number): number {
  return julianDay(new Date(Date.UTC(y, m - 1, d, 12)));
}

/** Số thế kỷ Julius kể từ J2000.0 */
export const centuries = (jd: number) => (jd - J2000) / 36525;

/** Năm (thập phân) tương ứng với JD, đủ dùng cho tuế sai */
export const yearOf = (jd: number) => 2000 + (jd - J2000) / 365.25;

export const norm360 = (d: number) => ((d % 360) + 360) % 360;
export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
