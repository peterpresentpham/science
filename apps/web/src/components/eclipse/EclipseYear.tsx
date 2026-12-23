'use client';

import type { Syzygy } from '@science/astro';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { dayOf, toDate, yearOfSyzygies, YEARS } from '@/lib/eclipse';

const W = 720;
const H = 230;
const X0 = 34;
const X1 = W - 12;
const Y = (lat: number) => 108 - lat * 17;

/**
 * Vì sao không phải tháng nào cũng có: mỗi chấm là một lần trăng non hoặc trăng tròn của năm, cao thấp theo độ lệch
 * của Mặt Trăng khỏi mặt phẳng quỹ đạo Trái Đất. Chỉ những chấm rơi vào dải giữa mới thành nhật thực, nguyệt thực.
 */
export function EclipseYear({
  current,
  onPick,
}: {
  current: Syzygy;
  onPick: (day: string) => void;
}) {
  const t = useTranslations('astronomy.eclipse');
  const locale = useLocale();
  const base = toDate(current.jd).getUTCFullYear();
  const [shift, setShift] = useState({ base, year: base });
  // Chọn kỳ ở năm khác thì biểu đồ đi theo
  if (shift.base !== base) setShift({ base, year: base });
  const { year } = shift;
  const go = (d: number) =>
    setShift((s) => ({ ...s, year: Math.min(YEARS[1], Math.max(YEARS[0], s.year + d)) }));
  const list = yearOfSyzygies(year);
  const start = Date.UTC(year, 0, 1);
  const days = (Date.UTC(year + 1, 0, 1) - start) / 86_400_000;
  const x = (ms: number) => X0 + ((X1 - X0) * (ms - start)) / 86_400_000 / days;
  const month = new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-GB', {
    month: locale === 'vi' ? 'numeric' : 'short',
    timeZone: 'UTC',
  });
  const day = new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-GB', {
    day: 'numeric',
    month: locale === 'vi' ? 'numeric' : 'short',
    timeZone: 'UTC',
  });
  const picked = dayOf(current);
  const step =
    'rounded-full border border-border p-1.5 outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40';
  return (
    <section className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold">{t('year.title')}</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={step}
            onClick={() => go(-1)}
            disabled={year <= YEARS[0]}
            aria-label={t('year.prev')}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <span className="tabular w-12 text-center font-semibold" aria-live="polite">
            {year}
          </span>
          <button
            type="button"
            className={step}
            onClick={() => go(1)}
            disabled={year >= YEARS[1]}
            aria-label={t('year.next')}
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>
      <p className="max-w-3xl text-muted">{t('year.text')}</p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={t('year.label', { year })}
      >
        <rect
          x={X0}
          y={Y(1.5)}
          width={X1 - X0}
          height={Y(-1.5) - Y(1.5)}
          style={{ fill: 'var(--accent)', opacity: 0.14 }}
        />
        <line x1={X0} x2={X1} y1={Y(0)} y2={Y(0)} style={{ stroke: 'var(--accent)' }} />
        {[5, -5].map((v) => (
          <text key={v} x={X0 - 6} y={Y(v) + 4} textAnchor="end" className="fill-muted text-[11px]">
            {v > 0 ? '+5°' : '−5°'}
          </text>
        ))}
        <text x={X0 - 6} y={Y(0) + 4} textAnchor="end" className="fill-muted text-[11px]">
          0°
        </text>
        {Array.from({ length: 12 }, (_, m) => (
          <text
            key={m}
            x={x(Date.UTC(year, m, 15))}
            y={H - 6}
            textAnchor="middle"
            className="fill-muted text-[11px]"
          >
            {month.format(new Date(Date.UTC(year, m, 15)))}
          </text>
        ))}
        {list.map((s) => {
          const cx = x(toDate(s.jd).getTime());
          const cy = Y(s.latitude);
          return (
            <g key={s.jd}>
              {s.type && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={dayOf(s) === picked ? 12 : 9.5}
                  style={{
                    fill: s.kind === 'solar' ? '#ffb347' : '#e2583e',
                    opacity: dayOf(s) === picked ? 1 : 0.65,
                  }}
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={5.5}
                style={{
                  fill: s.kind === 'solar' ? '#10131c' : '#f3f0e6',
                  stroke: 'var(--fg)',
                  strokeWidth: 1,
                }}
              />
            </g>
          );
        })}
      </svg>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-full border border-fg bg-[#10131c]" aria-hidden />
          {t('year.newMoon')}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-full border border-fg bg-[#f3f0e6]" aria-hidden />
          {t('year.fullMoon')}
        </li>
      </ul>
      <div role="group" aria-label={t('year.pick', { year })} className="flex flex-wrap gap-1.5">
        {list
          .filter((s) => s.type)
          .map((s) => (
            <button
              key={s.jd}
              type="button"
              aria-pressed={dayOf(s) === picked}
              onClick={() => onPick(dayOf(s))}
              className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent"
            >
              <span
                className="size-2.5 rounded-full"
                style={{ background: s.kind === 'solar' ? '#ffb347' : '#e2583e' }}
                aria-hidden
              />
              {day.format(toDate(s.jd))} ·{' '}
              {t('year.item', {
                kind: t(`kind.${s.kind}`).toLowerCase(),
                type: t(`type.${s.type!}`),
                typeLower: t(`type.${s.type!}`).toLowerCase(),
              })}
            </button>
          ))}
      </div>
    </section>
  );
}
