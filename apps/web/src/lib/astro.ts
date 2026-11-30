import { yearOf } from '@science/astro';

export type {
  BirthSky,
  ConstellationId,
  GravityBody,
  GravityRow,
  Hemisphere,
  PlanetId,
  Point,
  Season,
  SignId,
  Star,
  Stay,
} from '@science/astro';
export {
  ayanamsa,
  binomialPmf,
  birthSky,
  BODY_MASS,
  chanceRange,
  CONSTELLATION_BOUNDS,
  CONSTELLATION_LINES,
  constellationAt,
  constellationDays,
  constellationWidths,
  earthHeliocentricLongitude,
  ECLIPTIC_CROSSINGS,
  equinoxAt,
  fullMoons,
  GRAVITY_BODIES,
  gravityTable,
  julianDay,
  julianDayOf,
  moonPosition,
  MS_PEAK,
  northPoleAt,
  obliquity,
  PLANET_IDS,
  planetPosition,
  PRECESSION_PERIOD_YEARS,
  seasonOf,
  separation,
  SIGN_OF_CONSTELLATION,
  SIGN_ORIGINS,
  signAt,
  signDays,
  SIGNS,
  simulateGuesses,
  SKY_SOURCE,
  STARS,
  sunLongitude,
  sunLongitudeJ2000,
  ZODIAC_CONSTELLATIONS,
} from '@science/astro';

/** Năm thiên văn (1 TCN = 0) → chuỗi hiển thị: "2026", "500 TCN" / "500 BCE" */
export function formatAstroYear(y: number, locale: string): string {
  const r = Math.round(y);
  if (r > 0) return String(r);
  return locale === 'vi' ? `${1 - r} TCN` : `${1 - r} BCE`;
}

/** Màu cố định của Mặt Trời, Mặt Trăng, hành tinh (luôn kèm tên ở chú thích) */
export const BODY_COLOR = {
  sun: '#f5a524',
  moon: '#9ca3af',
  mercury: '#a8a29e',
  venus: '#e9d5a1',
  mars: '#e0603b',
  jupiter: '#d9a066',
  saturn: '#c9b27c',
} as const;

/** Bán kính chấm sao theo cấp sáng (cấp nhỏ = sáng = to) */
export const starRadius = (mag: number, scale = 1) => Math.max(0.35, (4.6 - mag) * 0.55) * scale;

export { yearOf };
