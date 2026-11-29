'use client';

import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import {
  branchColor,
  GERM_COLOR,
  hoursAt,
  JOURNEY_STAGES,
  LAST_STAGE,
  responseAt,
} from '@/lib/bio';

/**
 * Đồ thị mức hoạt động theo thời gian, cùng trục ngang với thanh thời gian phía trên (mỗi mốc cách
 * đều). Bấm vào đồ thị để nhảy tới thời điểm đó; rê chuột để xem giá trị. Có bảng thay thế.
 */

const W = 800;
const H = 170;
const TOP = 12;
const BOTTOM = 160;
const SAMPLES = 140;

type SeriesKey = 'bacteria' | 'innate' | 'antibodies' | 'memory';
const SERIES: Array<{ key: SeriesKey; color: string; dash?: string }> = [
  { key: 'bacteria', color: GERM_COLOR },
  { key: 'innate', color: branchColor('innate') },
  { key: 'antibodies', color: branchColor('adaptive') },
  { key: 'memory', color: branchColor('adaptive'), dash: '7 6' },
];

function valuesAt(position: number): Record<SeriesKey, number> {
  const r = responseAt(hoursAt(position));
  return {
    bacteria: r.bacteria,
    innate: Math.max(r.neutrophils, r.macrophages),
    antibodies: r.antibodies,
    memory: r.memory,
  };
}

const xOf = (p: number) => (p / LAST_STAGE) * W;
const yOf = (v: number) => BOTTOM - v * (BOTTOM - TOP);
const pct = (v: number) => `${Math.round(v * 100)}%`;

export function ResponseChart({
  position,
  onSeek,
}: {
  position: number;
  onSeek: (p: number) => void;
}) {
  const t = useTranslations('biology.journey');
  const [hover, setHover] = useState<number | null>(null);

  const paths = useMemo(() => {
    const pts = Array.from({ length: SAMPLES + 1 }, (_, i) => {
      const p = (i / SAMPLES) * LAST_STAGE;
      return { p, v: valuesAt(p) };
    });
    return Object.fromEntries(
      SERIES.map((s) => [
        s.key,
        pts
          .map((pt, i) => `${i ? 'L' : 'M'}${xOf(pt.p).toFixed(1)} ${yOf(pt.v[s.key]).toFixed(1)}`)
          .join(''),
      ])
    ) as Record<SeriesKey, string>;
  }, []);

  const toPosition = (e: React.MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.min(LAST_STAGE, Math.max(0, ((e.clientX - box.left) / box.width) * LAST_STAGE));
  };

  const shown = hover ?? position;
  const v = valuesAt(shown);

  return (
    <figure className="space-y-2">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-display font-semibold">{t('chart.title')}</span>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          {SERIES.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <svg width="22" height="8" aria-hidden>
                <line
                  x1="1"
                  y1="4"
                  x2="21"
                  y2="4"
                  style={{
                    stroke: s.color,
                    strokeWidth: 2,
                    strokeDasharray: s.dash,
                    strokeLinecap: 'round',
                  }}
                />
              </svg>
              {t(`chart.${s.key}`)}
            </li>
          ))}
        </ul>
      </figcaption>

      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="h-36 w-full cursor-crosshair touch-none sm:h-40"
          aria-hidden
          onPointerMove={(e) => setHover(toPosition(e))}
          onPointerLeave={() => setHover(null)}
          onClick={(e) => onSeek(toPosition(e))}
        >
          {JOURNEY_STAGES.map((s, i) => (
            <line
              key={s.id}
              x1={xOf(i)}
              x2={xOf(i)}
              y1={TOP}
              y2={BOTTOM}
              vectorEffect="non-scaling-stroke"
              style={{ stroke: 'var(--border)', strokeWidth: 1 }}
            />
          ))}
          <line
            x1={0}
            x2={W}
            y1={BOTTOM}
            y2={BOTTOM}
            vectorEffect="non-scaling-stroke"
            style={{ stroke: 'var(--border)' }}
          />
          {SERIES.map((s) => (
            <path
              key={s.key}
              d={paths[s.key]}
              vectorEffect="non-scaling-stroke"
              style={{
                fill: 'none',
                stroke: s.color,
                strokeWidth: 2,
                strokeDasharray: s.dash,
                strokeLinejoin: 'round',
                strokeLinecap: 'round',
              }}
            />
          ))}
          {hover !== null && (
            <line
              x1={xOf(hover)}
              x2={xOf(hover)}
              y1={TOP}
              y2={BOTTOM}
              vectorEffect="non-scaling-stroke"
              style={{ stroke: 'var(--muted)', strokeWidth: 1, strokeDasharray: '3 3' }}
            />
          )}
          <line
            x1={xOf(position)}
            x2={xOf(position)}
            y1={0}
            y2={H}
            vectorEffect="non-scaling-stroke"
            style={{ stroke: 'var(--accent)', strokeWidth: 2 }}
          />
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-1 z-10 w-max rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs shadow-card"
            style={
              hover > LAST_STAGE / 2
                ? { right: `${100 - (hover / LAST_STAGE) * 100 + 1}%` }
                : { left: `${(hover / LAST_STAGE) * 100 + 1}%` }
            }
          >
            {SERIES.map((s) => (
              <div key={s.key} className="flex justify-between gap-3">
                <span className="text-muted">{t(`chart.${s.key}`)}</span>
                <span className="tabular font-mono">{pct(v[s.key])}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="text-xs text-muted">
        {t('chart.note')} {t('chart.seek')}.
      </p>
      <details className="text-sm">
        <summary className="cursor-pointer text-muted hover:text-fg">{t('chart.table')}</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[30rem] text-left">
            <thead className="text-muted">
              <tr>
                <th className="py-1 pr-3 font-medium">{t('chart.colStage')}</th>
                {SERIES.map((s) => (
                  <th key={s.key} className="py-1 pr-3 text-right font-medium">
                    {t(`chart.${s.key}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {JOURNEY_STAGES.map((s, i) => {
                const row = valuesAt(i);
                return (
                  <tr key={s.id} className="border-t border-border">
                    <td className="py-1 pr-3">
                      {t(`stage.${s.id}.time`)} · {t(`stage.${s.id}.title`)}
                    </td>
                    {SERIES.map((c) => (
                      <td key={c.key} className="tabular py-1 pr-3 text-right font-mono">
                        {pct(row[c.key])}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
