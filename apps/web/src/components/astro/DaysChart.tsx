'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { constellationDays } from '@/lib/astro';
import { formatNumber } from '@/lib/format';
import { useToday } from '@/lib/use-today';

const AVG = 365.25 / 12;

/**
 * Mặt Trời ở mỗi chòm bao nhiêu ngày trong năm nay (theo ranh giới IAU), so với 30,4 ngày của mỗi cung
 * đều nhau. Mỗi hàng ghi số ngày và khoảng ngày, nên đây vừa là đồ thị vừa là bảng.
 */
export function DaysChart() {
  const t = useTranslations('astronomy');
  const locale = useLocale();
  const year = Number(useToday().slice(0, 4));
  const stays = useMemo(() => constellationDays(year), [year]);
  const max = Math.max(...stays.map((s) => s.days));
  const fmt = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric' });
  const day = (iso: string) => fmt.format(new Date(`${iso}T12:00:00Z`));
  const scale = (v: number) => `${(v / (max + 2)) * 100}%`;
  return (
    <section
      aria-label={t('sky.daysTitle')}
      className="hud-frame space-y-3 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <ul className="space-y-1.5 text-sm" aria-label={t('sky.daysAria', { year })}>
        {stays.map((s) => (
          <li
            key={s.id}
            className="grid grid-cols-[6rem_minmax(0,1fr)_2.5rem] items-center gap-2 sm:grid-cols-[7rem_minmax(0,1fr)_2.5rem_7.5rem]"
          >
            <span className={s.id === 'Oph' ? 'font-semibold' : ''}>{t(`con.${s.id}`)}</span>
            <span className="relative h-4 rounded-sm bg-surface-2">
              <span
                className="absolute inset-y-0 left-0 rounded-r-[4px]"
                style={{
                  width: scale(s.days),
                  background: s.id === 'Oph' ? 'var(--fg)' : 'var(--accent)',
                }}
              />
              <span
                aria-hidden
                className="absolute inset-y-[-3px] w-px bg-fg"
                style={{ left: scale(AVG) }}
              />
            </span>
            <span className="tabular text-right font-mono">{formatNumber(s.days, locale)}</span>
            <span className="tabular hidden font-mono text-xs text-muted sm:block">
              {day(s.from)} – {day(s.to)}
            </span>
          </li>
        ))}
      </ul>
      <ul
        className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted"
        aria-label={t('zodiac.legend')}
      >
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-4 rounded-sm bg-accent" />
          {t('sky.daysWithSign')}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-4 rounded-sm bg-fg" />
          {t('sky.daysNoSign')}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-3 w-px bg-fg" />
          {t('sky.daysAvg', { n: formatNumber(Math.round(AVG * 10) / 10, locale) })}
        </li>
      </ul>
    </section>
  );
}
