'use client';

import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useMemo } from 'react';

import { constellationDays, SIGN_ORIGINS, signDays, type SignId } from '@/lib/astro';
import { useToday } from '@/lib/use-today';

/**
 * 12 thẻ cung: tên trong MUL.APIN và nghĩa, nguồn gốc, ngày theo tử vi so với ngày Mặt Trời thật sự ở
 * chòm cùng tên trong năm nay, sao sáng nhất của chòm. `media`: ảnh của từng cung, dựng sẵn ở server.
 */
export function SignCards({ media }: { media: Readonly<Record<SignId, ReactNode>> }) {
  const t = useTranslations('astronomy');
  const locale = useLocale();
  const year = Number(useToday().slice(0, 4));
  const rows = useMemo(() => {
    const real = constellationDays(year);
    return signDays(year).map((s) => {
      const origin = SIGN_ORIGINS[s.id];
      return { ...s, origin, real: real.find((r) => r.id === origin.constellation)! };
    });
  }, [year]);
  const fmt = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'numeric',
    timeZone: 'UTC',
  });
  const range = (from: string, to: string) =>
    `${fmt.format(new Date(from))} – ${fmt.format(new Date(to))}`;

  return (
    <ul aria-label={t('history.signsTitle')} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((r) => (
        <li
          key={r.id}
          id={`sign-${r.id}`}
          className="flex scroll-mt-24 flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card target:border-accent target:ring-2 target:ring-ring"
        >
          {media[r.id]}
          <div>
            <h3 className="font-display text-lg font-semibold">{t(`sign.${r.id}`)}</h3>
            <p className="text-sm">
              <span className="font-mono text-accent">{r.origin.sumerian}</span>{' '}
              <span className="text-muted">“{t(`history.signs.${r.id}.meaning`)}”</span>
            </p>
          </div>
          <p className="flex-1 text-sm">{t(`history.signs.${r.id}.text`)}</p>
          <dl className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <dt className="text-muted">{t('history.signDates')}</dt>
              <dd className="tabular font-mono">{range(r.from, r.to)}</dd>
            </div>
            <div>
              <dt className="text-muted">{t('history.realDates')}</dt>
              <dd className="tabular font-mono">{range(r.real.from, r.real.to)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted">{t('history.brightest')}</dt>
              <dd>{r.origin.star}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}
