'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { AIDS_CD4, aidsYear, branchColor, CD4_YEARS, cd4Course, NORMAL_CD4 } from '@/lib/bio';
import { formatNumber } from '@/lib/format';
import { useUrlParam } from '@/lib/url-state';

const T_COLOR = branchColor('adaptive');
const W = 600;
const H = 240;
const L = 44;
const R = 12;
const TOP = 12;
const B = 30;
const MAX = 1100;
const x = (yr: number) => L + (yr / CD4_YEARS) * (W - L - R);
const y = (c: number) => TOP + (1 - Math.min(c, MAX) / MAX) * (H - TOP - B);

/** Đọc `?art=`: số năm (0,5–14) hoặc không có = không điều trị */
function parseArt(v: string | null): number | null {
  const n = Number(v);
  return v !== null && Number.isFinite(n) && n >= 0.5 && n <= 14 ? Math.round(n * 2) / 2 : null;
}

/**
 * HIV tấn công chính tế bào T hỗ trợ (CD4). Không điều trị: số CD4 giảm dần qua nhiều năm tới ngưỡng
 * AIDS. Có thuốc kháng virus: số CD4 hồi lại. Chọn năm bắt đầu uống thuốc để so sánh.
 */
export function HivCourse() {
  const t = useTranslations('biology.disorders.hiv');
  const locale = useLocale();
  const [artParam, setArtParam] = useUrlParam('art');
  const art = parseArt(artParam);
  const [lastArt, setLastArt] = useState(6);
  const [hover, setHover] = useState<number | null>(null);
  const base = useMemo(() => cd4Course(null), []);
  const course = useMemo(() => cd4Course(art), [art]);
  const aids = aidsYear(course);
  const recover =
    aids !== null && art !== null
      ? course.find((p) => p.year > art && p.cd4 >= AIDS_CD4)?.year
      : undefined;
  const n = (v: number) => formatNumber(v, locale);
  const yrs = (v: number) => formatNumber(Math.round(v * 10) / 10, locale);

  const path = (pts: typeof course) =>
    pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.year).toFixed(1)} ${y(p.cd4).toFixed(1)}`).join('');
  const shown = hover === null ? null : course[hover]!;

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    const yr = Math.max(0, Math.min(CD4_YEARS, ((px - L) / (W - L - R)) * CD4_YEARS));
    setHover(Math.round(yr / (CD4_YEARS / (course.length - 1))));
  };

  const setArt = (v: number | null) => {
    if (v !== null) setLastArt(v);
    setArtParam(v === null ? null : String(v));
  };

  return (
    <section
      aria-label={t('title')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={art === null}
          onClick={() => setArt(null)}
          className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
        >
          {t('untreated')}
        </button>
        <button
          type="button"
          aria-pressed={art !== null}
          onClick={() => setArt(art ?? lastArt)}
          className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
        >
          {t('treated')}
        </button>
        <label className="flex min-w-56 flex-1 items-center gap-3 text-sm">
          <span className="shrink-0 text-muted">{t('startAt', { y: yrs(art ?? lastArt) })}</span>
          <input
            type="range"
            min={0.5}
            max={14}
            step={0.5}
            value={art ?? lastArt}
            onChange={(e) => setArt(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </label>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-none"
        role="img"
        aria-label={t('chartAria')}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        {/* Vùng bình thường và vùng AIDS */}
        <rect
          x={L}
          y={y(MAX)}
          width={W - L - R}
          height={y(NORMAL_CD4[0]) - y(MAX)}
          style={{ fill: 'color-mix(in oklch, var(--series-3) 9%, transparent)' }}
        />
        <rect
          x={L}
          y={y(AIDS_CD4)}
          width={W - L - R}
          height={y(0) - y(AIDS_CD4)}
          style={{ fill: 'color-mix(in oklch, var(--danger) 12%, transparent)' }}
        />
        <line
          x1={L}
          x2={W - R}
          y1={y(AIDS_CD4)}
          y2={y(AIDS_CD4)}
          style={{ stroke: 'var(--danger)', strokeDasharray: '4 3' }}
        />
        <text
          x={W - R - 4}
          y={y(MAX) + 14}
          textAnchor="end"
          style={{ fontSize: 11, fill: 'var(--muted)' }}
        >
          {t('normalZone')}
        </text>
        <text
          x={W - R - 4}
          y={y(AIDS_CD4) + 14}
          textAnchor="end"
          style={{ fontSize: 11, fill: 'var(--fg)' }}
        >
          {t('aidsZone')}
        </text>
        {/* Trục */}
        {[0, 200, 500, 1000].map((v) => (
          <g key={v}>
            <line
              x1={L}
              x2={W - R}
              y1={y(v)}
              y2={y(v)}
              style={{ stroke: 'var(--border)', strokeWidth: v ? 0.5 : 1 }}
            />
            <text
              x={L - 6}
              y={y(v) + 4}
              textAnchor="end"
              style={{ fontSize: 11, fill: 'var(--muted)' }}
            >
              {n(v)}
            </text>
          </g>
        ))}
        {[0, 5, 10, 15].map((v) => (
          <text
            key={v}
            x={x(v)}
            y={H - 10}
            textAnchor="middle"
            style={{ fontSize: 11, fill: 'var(--muted)' }}
          >
            {v === 15 ? t('yearsAxis', { n: v }) : n(v)}
          </text>
        ))}
        {/* Không điều trị (đường tham chiếu khi đang xem có thuốc) */}
        {art !== null && (
          <path
            d={path(base)}
            style={{ fill: 'none', stroke: 'var(--muted)', strokeWidth: 2, strokeDasharray: '5 4' }}
          />
        )}
        <path d={path(course)} style={{ fill: 'none', stroke: T_COLOR, strokeWidth: 2.5 }} />
        {art !== null && (
          <g>
            <line
              x1={x(art)}
              x2={x(art)}
              y1={TOP}
              y2={y(0)}
              style={{ stroke: 'var(--accent)', strokeWidth: 1.5 }}
            />
            <text
              x={x(art) + (art > 11 ? -4 : 4)}
              y={TOP + 12}
              textAnchor={art > 11 ? 'end' : 'start'}
              style={{ fontSize: 11, fill: 'var(--fg)' }}
            >
              {t('artMark')}
            </text>
          </g>
        )}
        {shown && (
          <g pointerEvents="none">
            <line
              x1={x(shown.year)}
              x2={x(shown.year)}
              y1={TOP}
              y2={y(0)}
              style={{ stroke: 'var(--muted)', strokeDasharray: '2 3' }}
            />
            <circle
              cx={x(shown.year)}
              cy={y(shown.cd4)}
              r={4.5}
              style={{ fill: T_COLOR, stroke: 'var(--surface)', strokeWidth: 2 }}
            />
          </g>
        )}
      </svg>

      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 text-sm">
        <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label={t('legend')}>
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="h-0.5 w-5" style={{ background: T_COLOR }} />
            {art === null ? t('untreated') : t('treated')}
          </li>
          {art !== null && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="w-5 border-t-2 border-dashed border-muted" />
              {t('untreated')}
            </li>
          )}
        </ul>
        <p className="tabular font-mono text-muted" aria-live="off">
          {shown ? t('readout', { y: yrs(shown.year), n: n(shown.cd4) }) : t('readoutHint')}
        </p>
      </div>

      <p aria-live="polite" className="rounded-2xl border border-border bg-bg p-3">
        {art === null
          ? t('summaryUntreated', { y: yrs(aids ?? CD4_YEARS) })
          : aids === null
            ? t('summaryEarly', { y: yrs(art) })
            : t('summaryLate', { y: yrs(art), aids: yrs(aids), back: yrs(recover ?? CD4_YEARS) })}
      </p>
      <p className="text-xs text-muted">{t('note')}</p>
    </section>
  );
}
