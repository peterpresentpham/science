import { sunLongitude } from './sun';
import { julianDayOf } from './time';
import { type ConstellationId, signAt, type SignId, SIGNS } from './zodiac';

/** Tên chòm trong MUL.APIN (chuyển tự tiếng Sumer), chòm IAU cùng tên và sao sáng nhất của chòm */
export const SIGN_ORIGINS: Readonly<
  Record<SignId, { sumerian: string; constellation: ConstellationId; star: string }>
> = {
  aries: { sumerian: 'LÚ.ḪUN.GÁ', constellation: 'Ari', star: 'Hamal' },
  taurus: { sumerian: 'GU₄.AN.NA', constellation: 'Tau', star: 'Aldebaran' },
  gemini: { sumerian: 'MAŠ.TAB.BA.GAL.GAL', constellation: 'Gem', star: 'Pollux' },
  cancer: { sumerian: 'AL.LUL', constellation: 'Cnc', star: 'Tarf' },
  leo: { sumerian: 'UR.GU.LA', constellation: 'Leo', star: 'Regulus' },
  virgo: { sumerian: 'AB.SÍN', constellation: 'Vir', star: 'Spica' },
  libra: { sumerian: 'ZI.BA.AN.NA', constellation: 'Lib', star: 'Zubeneschamali' },
  scorpio: { sumerian: 'GÍR.TAB', constellation: 'Sco', star: 'Antares' },
  sagittarius: { sumerian: 'PA.BIL.SAG', constellation: 'Sgr', star: 'Kaus Australis' },
  capricorn: { sumerian: 'SUḪUR.MÁŠ', constellation: 'Cap', star: 'Deneb Algedi' },
  aquarius: { sumerian: 'GU.LA', constellation: 'Aqr', star: 'Sadalsuud' },
  pisces: { sumerian: 'KUN.MEŠ', constellation: 'Psc', star: 'Alpherg' },
};

export type SignStay = { id: SignId; from: string; to: string };

/** Ngày đầu và ngày cuối của mỗi cung tử vi (nhiệt đới) trong năm, xét lúc 12:00 UTC mỗi ngày */
export function signDays(year: number): SignStay[] {
  const runs: SignStay[] = [];
  for (let i = 0; ; i++) {
    const dt = new Date(Date.UTC(year, 0, 1 + i, 12));
    if (dt.getUTCFullYear() !== year) break;
    const day = dt.toISOString().slice(0, 10);
    const id = signAt(sunLongitude(julianDayOf(year, dt.getUTCMonth() + 1, dt.getUTCDate())));
    const last = runs.at(-1);
    if (last?.id === id) last.to = day;
    else runs.push({ id, from: day, to: day });
  }
  // Ma Kết vắt qua năm mới: bắt đầu cuối năm, kết thúc đầu năm
  const head = runs.shift()!;
  runs.at(-1)!.to = head.to;
  return SIGNS.map((id) => runs.find((r) => r.id === id)!);
}
