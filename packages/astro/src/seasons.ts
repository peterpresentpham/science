/**
 * Mùa lúc sinh theo bán cầu (mùa khí tượng: xuân 3–5, hạ 6–8, thu 9–11, đông 12–2 ở Bắc bán cầu; Nam
 * bán cầu ngược lại). Cung tử vi chỉ theo ngày trong năm nên giống nhau ở hai bán cầu, còn mùa thì đảo.
 * Đây là phép thử phân biệt "ảnh hưởng của mùa" với "ảnh hưởng của cung".
 */
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export type Season = (typeof SEASONS)[number];
export type Hemisphere = 'north' | 'south';

export function seasonOf(month: number, hemisphere: Hemisphere): Season {
  const m = hemisphere === 'north' ? month : ((month + 5) % 12) + 1;
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}

/**
 * Ví dụ thật về tháng sinh: nguy cơ đa xơ cứng cao nhất ở người sinh tháng 5 tại Bắc bán cầu (Willer
 * và cộng sự, BMJ 2005) và ở người sinh tháng 11–12 tại Úc (Staples và cộng sự, BMJ 2010): cùng là
 * cuối xuân, nhưng khác cung.
 */
export const MS_PEAK: Readonly<Record<Hemisphere, readonly number[]>> = {
  north: [5],
  south: [11, 12],
};
