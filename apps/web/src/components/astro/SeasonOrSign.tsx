'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import {
  type Hemisphere,
  julianDayOf,
  MS_PEAK,
  type Season,
  seasonOf,
  signAt,
  sunLongitude,
} from '@/lib/astro';

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const HEMI: readonly Hemisphere[] = ['north', 'south'];
/** Màu mùa đi kèm chữ, không dùng màu một mình */
const SEASON_COLOR: Record<Season, string> = {
  spring: 'oklch(0.72 0.14 150)',
  summer: 'oklch(0.8 0.14 85)',
  autumn: 'oklch(0.66 0.15 45)',
  winter: 'oklch(0.68 0.11 245)',
};

/**
 * Mùa hay cung? Cung tử vi chỉ theo ngày trong năm nên giống nhau ở hai bán cầu, còn mùa thì đảo. Nếu
 * một đặc điểm theo tháng sinh đảo theo bán cầu (như nguy cơ đa xơ cứng), nó do mùa, không do cung.
 */
export function SeasonOrSign() {
  const t = useTranslations('astronomy');
  const locale = useLocale();
  const [month, setMonth] = useState(5);
  const monthName = (m: number, style: 'short' | 'long') =>
    new Intl.DateTimeFormat(locale, { month: style, timeZone: 'UTC' }).format(
      new Date(Date.UTC(2026, m - 1, 15))
    );
  const signsOf = (m: number) => {
    const a = signAt(sunLongitude(julianDayOf(2026, m, 1)));
    const b = signAt(sunLongitude(julianDayOf(2026, m, 28)));
    return a === b ? [a] : [a, b];
  };

  return (
    <section
      aria-label={t('tests.season.title')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] table-fixed border-separate border-spacing-0.5 text-center text-xs">
          <caption className="sr-only">{t('tests.season.tableCaption')}</caption>
          <thead>
            <tr>
              <th className="w-24" />
              {MONTHS.map((m) => (
                <th key={m} scope="col" className="p-0 font-normal">
                  <button
                    type="button"
                    aria-pressed={month === m}
                    onClick={() => setMonth(m)}
                    className="w-full rounded-md py-1 outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-accent/15 aria-pressed:font-semibold"
                  >
                    {monthName(m, 'short')}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HEMI.map((h) => (
              <tr key={h}>
                <th scope="row" className="pr-1 text-left font-medium">
                  {t(`tests.season.${h}`)}
                </th>
                {MONTHS.map((m) => {
                  const s = seasonOf(m, h);
                  const ms = MS_PEAK[h].includes(m);
                  return (
                    <td
                      key={m}
                      className={`h-9 rounded-md ${month === m ? 'ring-2 ring-fg' : ''}`}
                      style={{ background: SEASON_COLOR[s] }}
                    >
                      <span className="sr-only">{t(`tests.season.s.${s}`)}</span>
                      {ms && (
                        <span
                          aria-label={t('tests.season.msMark')}
                          className="font-bold text-black"
                        >
                          ●
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <th scope="row" className="pr-1 text-left font-medium">
                {t('tests.season.signRow')}
              </th>
              {MONTHS.map((m) => (
                <td key={m} className="rounded-md bg-surface-2 px-0.5 py-1 leading-tight">
                  {signsOf(m)
                    .map((s) => t(`sign.${s}`))
                    .join(' / ')}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <ul className="flex flex-wrap gap-3 text-xs text-muted">
        {(['spring', 'summer', 'autumn', 'winter'] as const).map((s) => (
          <li key={s} className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm" style={{ background: SEASON_COLOR[s] }} />
            {t(`tests.season.s.${s}`)}
          </li>
        ))}
        <li>● {t('tests.season.msMark')}</li>
      </ul>
      <p aria-live="polite" className="rounded-2xl border border-border bg-bg p-4">
        {t('tests.season.readout', {
          m: month,
          month: monthName(month, 'long'),
          signs: signsOf(month)
            .map((s) => t(`sign.${s}`))
            .join(' / '),
          north: t(`tests.season.s.${seasonOf(month, 'north')}`).toLocaleLowerCase(locale),
          south: t(`tests.season.s.${seasonOf(month, 'south')}`).toLocaleLowerCase(locale),
        })}
      </p>
      <p className="text-sm">{t('tests.season.msText')}</p>
    </section>
  );
}
