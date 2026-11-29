import { PRECESSION_DEG_PER_YEAR } from './precession';
import { ECLIPTIC_CROSSINGS } from './sky';
import { sunLongitude, sunLongitudeJ2000 } from './sun';
import { julianDayOf, norm360 } from './time';

/** 12 cung đều nhau 30°, bắt đầu từ điểm xuân phân (cung "nhiệt đới" của chiêm tinh phương Tây) */
export const SIGNS = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
] as const;
export type SignId = (typeof SIGNS)[number];

/** 13 chòm IAU mà Mặt Trời đi qua (viết tắt IAU) theo thứ tự trên hoàng đạo, và cung trùng tên */
export const ZODIAC_CONSTELLATIONS = [
  'Ari',
  'Tau',
  'Gem',
  'Cnc',
  'Leo',
  'Vir',
  'Lib',
  'Sco',
  'Oph',
  'Sgr',
  'Cap',
  'Aqr',
  'Psc',
] as const;
export type ConstellationId = (typeof ZODIAC_CONSTELLATIONS)[number];

export const SIGN_OF_CONSTELLATION: Readonly<Record<ConstellationId, SignId | null>> = {
  Ari: 'aries',
  Tau: 'taurus',
  Gem: 'gemini',
  Cnc: 'cancer',
  Leo: 'leo',
  Vir: 'virgo',
  Lib: 'libra',
  Sco: 'scorpio',
  Oph: null,
  Sgr: 'sagittarius',
  Cap: 'capricorn',
  Aqr: 'aquarius',
  Psc: 'pisces',
};

/** Cung chứa một kinh độ (của ngày đó) */
export const signAt = (lonOfDate: number): SignId => SIGNS[Math.floor(norm360(lonOfDate) / 30)]!;

/** Chòm IAU chứa một kinh độ J2000 trên hoàng đạo */
export function constellationAt(lonJ2000: number): ConstellationId {
  const l = norm360(lonJ2000);
  let id = ECLIPTIC_CROSSINGS.at(-1)!.id;
  for (const c of ECLIPTIC_CROSSINGS) if (l >= c.lon) id = c.id;
  return id as ConstellationId;
}

/** Bề rộng (độ) của mỗi chòm dọc hoàng đạo */
export function constellationWidths(): { id: ConstellationId; from: number; width: number }[] {
  return ECLIPTIC_CROSSINGS.map((c, i) => {
    const next = ECLIPTIC_CROSSINGS[(i + 1) % ECLIPTIC_CROSSINGS.length]!;
    return { id: c.id as ConstellationId, from: c.lon, width: norm360(next.lon - c.lon) };
  });
}

/**
 * Độ lệch giữa cung "nhiệt đới" và cung "theo sao" của chiêm tinh Ấn Độ (ayanamsa Lahiri), gần đúng:
 * 23,85° năm 2000, tăng theo tuế sai.
 */
export const ayanamsa = (year: number) => 23.853 + (year - 2000) * PRECESSION_DEG_PER_YEAR;

export type BirthSky = {
  /** Kinh độ Mặt Trời (của ngày đó) */
  lon: number;
  /** Cung theo tử vi phương Tây */
  tropical: SignId;
  /** Cung theo chiêm tinh Ấn Độ (sidereal, Lahiri) */
  sidereal: SignId;
  /** Chòm sao Mặt Trời thật sự đứng trước, theo ranh giới IAU */
  constellation: ConstellationId;
};

/** Ba câu trả lời cho "tôi thuộc cung nào?" của một ngày (lúc 12:00 UTC) */
export function birthSky(y: number, m: number, d: number): BirthSky {
  const jd = julianDayOf(y, m, d);
  const lon = sunLongitude(jd);
  return {
    lon,
    tropical: signAt(lon),
    sidereal: signAt(lon - ayanamsa(y)),
    constellation: constellationAt(sunLongitudeJ2000(jd)),
  };
}

export type Stay = {
  id: ConstellationId;
  days: number;
  /** Ngày đầu và ngày cuối (yyyy-mm-dd); chòm vắt qua năm mới thì `from` nằm cuối năm */
  from: string;
  to: string;
};

/** Mặt Trời ở mỗi chòm bao nhiêu ngày trong năm `year` (xét lúc 12:00 UTC mỗi ngày) */
export function constellationDays(year: number): Stay[] {
  const leap = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;
  const runs: Stay[] = [];
  for (let i = 0; i < (leap ? 366 : 365); i++) {
    const dt = new Date(Date.UTC(year, 0, 1 + i, 12));
    const day = dt.toISOString().slice(0, 10);
    const id = constellationAt(
      sunLongitudeJ2000(julianDayOf(year, dt.getUTCMonth() + 1, dt.getUTCDate()))
    );
    const last = runs.at(-1);
    if (last?.id === id) {
      last.days++;
      last.to = day;
    } else runs.push({ id, days: 1, from: day, to: day });
  }
  // Ghép khoảng cuối năm với khoảng đầu năm của cùng chòm (Nhân Mã)
  if (runs.length > 1 && runs[0]!.id === runs.at(-1)!.id) {
    const head = runs.shift()!;
    const tail = runs.at(-1)!;
    tail.days += head.days;
    tail.to = head.to;
  }
  return ZODIAC_CONSTELLATIONS.map((id) => runs.find((r) => r.id === id)!);
}
