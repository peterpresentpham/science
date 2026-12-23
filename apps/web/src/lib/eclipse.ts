import { type Site, syzygiesOf, type Syzygy } from '@science/astro';

/** Các kỳ được chọn sẵn, kèm nơi nên đứng xem; không có `site` thì lấy điểm cực đại */
export const FEATURED: readonly { day: string; site?: Site & { key: string } }[] = [
  { day: '1995-10-24', site: { key: 'phanThiet', lat: 10.93, lon: 108.1 } },
  { day: '2027-02-06' },
  { day: '2027-08-02', site: { key: 'luxor', lat: 25.69, lon: 32.64 } },
  { day: '2028-07-22', site: { key: 'sydney', lat: -33.87, lon: 151.21 } },
  { day: '2070-04-11' },
  { day: '2025-09-07' },
  { day: '2028-07-06' },
  { day: '2028-12-31' },
];
export const DEFAULT_DAY = '2027-08-02';
export const CITIES = [
  { key: 'hanoi', lat: 21.03, lon: 105.85 },
  { key: 'hcm', lat: 10.78, lon: 106.7 },
] as const;

export const YEARS = [1900, 2100] as const;

export const toDate = (jd: number) => new Date((jd - 2440587.5) * 86_400_000);
/** Ngày UT của kỳ nhật thực, nguyệt thực: cũng là mã trên URL */
export const dayOf = (e: Syzygy) => toDate(e.jd).toISOString().slice(0, 10);

const cache = new Map<number, Syzygy[]>();
export function yearOfSyzygies(year: number): Syzygy[] {
  let list = cache.get(year);
  if (!list) cache.set(year, (list = syzygiesOf(year)));
  return list;
}

export function findEclipse(day: string | null): Syzygy | null {
  const m = /^(\d{4})-\d\d-\d\d$/.exec(day ?? '');
  if (!m) return null;
  const year = Number(m[1]);
  if (year < YEARS[0] || year > YEARS[1]) return null;
  return yearOfSyzygies(year).find((e) => e.type && dayOf(e) === day) ?? null;
}

/** `?site=lat,lon` */
export function parseSite(v: string | null): Site | null {
  const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(v ?? '');
  if (!m) return null;
  const lat = Number(m[1]);
  const lon = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat, lon } : null;
}
export const siteParam = (s: Site) => `${s.lat.toFixed(2)},${s.lon.toFixed(2)}`;
