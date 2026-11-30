'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { formatNumber } from '@/lib/format';
import {
  JAR_DEFAULT,
  JAR_RANGE,
  jarAdvice,
  type JarInput,
  type JarPoint,
  LIDS,
  simulateJar,
} from '@/lib/plants';
import { setUrlParams, useUrlParam } from '@/lib/url-state';

const W = 600;
const H = 150;
const L = 46;
const R = 10;
const TOP = 10;
const B = 22;
const SLIDERS = ['light', 'leafCm2', 'waterMl'] as const;
type Slider = (typeof SLIDERS)[number];
const CHARTS = [
  { id: 'co2', value: (p: JarPoint) => p.co2 },
  { id: 'water', value: (p: JarPoint) => p.soil + p.glass },
  { id: 'temp', value: (p: JarPoint) => p.temp },
] as const;

/** Làm tròn mốc trên của trục lên số đẹp */
function niceMax(v: number) {
  const base = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 5, 10].map((k) => k * base).find((m) => m >= v)!;
}

function Chart({
  title,
  points,
  value,
  hour,
  setHour,
  format,
}: {
  title: string;
  points: readonly JarPoint[];
  value: (p: JarPoint) => number;
  hour: number | null;
  setHour: (h: number | null) => void;
  format: (v: number) => string;
}) {
  const t = useTranslations('plants.jar');
  const last = points.length - 1;
  const max = niceMax(Math.max(1, ...points.map(value)));
  const x = (h: number) => L + (h / last) * (W - L - R);
  const y = (v: number) => TOP + (1 - v / max) * (H - TOP - B);
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full touch-pan-y"
      role="img"
      aria-label={t('chartAria', { name: title })}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const px = ((e.clientX - box.left) / box.width) * W;
        setHour(Math.max(0, Math.min(last, Math.round(((px - L) / (W - L - R)) * last))));
      }}
      onPointerLeave={() => setHour(null)}
    >
      {/* Ban đêm (đèn tắt) */}
      {Array.from({ length: last / 24 }, (_, d) => (
        <rect
          key={d}
          x={x(d * 24 + 12)}
          y={TOP}
          width={x(12) - x(0)}
          height={H - TOP - B}
          style={{ fill: 'var(--surface-2)' }}
        />
      ))}
      {[0, max / 2, max].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} style={{ stroke: 'var(--border)' }} />
          <text
            x={L - 6}
            y={y(v) + 4}
            textAnchor="end"
            className="tabular"
            style={{ fontSize: 11, fill: 'var(--muted)' }}
          >
            {format(v)}
          </text>
        </g>
      ))}
      {Array.from({ length: last / 24 }, (_, d) => (
        <text
          key={d}
          x={x(d * 24 + 12)}
          y={H - 6}
          textAnchor="middle"
          style={{ fontSize: 11, fill: 'var(--muted)' }}
        >
          {t('day', { n: d + 1 })}
        </text>
      ))}
      <path
        d={points
          .map((p, i) => `${i ? 'L' : 'M'}${x(p.hour).toFixed(1)} ${y(value(p)).toFixed(1)}`)
          .join('')}
        style={{ fill: 'none', stroke: 'var(--accent)', strokeWidth: 2, strokeLinejoin: 'round' }}
      />
      {hour !== null && (
        <g>
          <line
            x1={x(hour)}
            x2={x(hour)}
            y1={TOP}
            y2={H - B}
            style={{ stroke: 'var(--muted)', strokeDasharray: '3 3' }}
          />
          <circle
            cx={x(hour)}
            cy={y(value(points[hour]!))}
            r={4}
            style={{ fill: 'var(--accent)', stroke: 'var(--surface)', strokeWidth: 2 }}
          />
        </g>
      )}
    </svg>
  );
}

/** Mô phỏng bình 5 lít trong 7 ngày: nắp, ánh sáng, lượng lá, nước → CO₂, nước, nhiệt độ. Lưu trên URL. */
export function TerrariumLab() {
  const t = useTranslations('plants.jar');
  const locale = useLocale();
  const [lidParam] = useUrlParam('lid');
  const [light] = useUrlParam('light');
  const [leafCm2] = useUrlParam('leafCm2');
  const [waterMl] = useUrlParam('waterMl');
  const [hour, setHour] = useState<number | null>(null);
  const read = (k: Slider, v: string | null) => {
    const n = Number(v);
    return v && n >= JAR_RANGE[k].min && n <= JAR_RANGE[k].max ? n : JAR_DEFAULT[k];
  };
  const lid = LIDS.find((l) => l === lidParam) ?? JAR_DEFAULT.lid;
  const lightValue = read('light', light);
  const leafValue = read('leafCm2', leafCm2);
  const waterValue = read('waterMl', waterMl);
  const input: JarInput = useMemo(
    () => ({ lid, light: lightValue, leafCm2: leafValue, waterMl: waterValue }),
    [lid, lightValue, leafValue, waterValue]
  );
  const points = useMemo(() => simulateJar(input), [input]);
  const advice = jarAdvice(input, points);
  const shown = points[hour ?? points.length - 1]!;
  const set = (patch: Partial<JarInput>) =>
    setUrlParams(
      Object.fromEntries(
        Object.entries(patch).map(([k, v]) => [
          k,
          v === JAR_DEFAULT[k as keyof JarInput] ? null : String(v),
        ])
      )
    );
  const n = (v: number, digits = 0) => formatNumber(Number(v.toFixed(digits)), locale);

  return (
    <section
      aria-label={t('labTitle')}
      className="hud-frame grid gap-6 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('lid')}>
          <span className="hud-label mr-1 text-muted">{t('lid')}</span>
          {LIDS.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={l === lid}
              onClick={() => set({ lid: l })}
              className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
            >
              {t(`lids.${l}`)}
            </button>
          ))}
        </div>
        {SLIDERS.map((k) => (
          <label key={k} className="block space-y-1 text-sm">
            <span className="flex items-baseline justify-between gap-2">
              <span className="font-medium">{t(`slider.${k}`)}</span>
              <span className="tabular font-mono text-xs text-muted">
                {n(input[k])} {t(`unit.${k}`)}
              </span>
            </span>
            <input
              type="range"
              {...JAR_RANGE[k]}
              value={input[k]}
              onChange={(e) => set({ [k]: Number(e.target.value) })}
              className="w-full accent-[var(--accent)]"
            />
          </label>
        ))}
        <ul
          className="space-y-2 rounded-2xl border border-border bg-bg p-4 text-sm"
          aria-live="polite"
        >
          {advice.map((a) => (
            <li key={a}>{t(`advice.${a}`)}</li>
          ))}
        </ul>
      </div>
      <div className="space-y-3">
        <p className="tabular text-sm">
          {t('readout', {
            day: Math.floor(shown.hour / 24) + 1,
            h: shown.hour % 24,
            co2: n(shown.co2),
            rh: n(shown.humidity * 100),
            temp: n(shown.temp, 1),
            soil: n(shown.soil, 1),
            glass: n(shown.glass, 1),
          })}
        </p>
        {CHARTS.map((c) => (
          <div key={c.id}>
            <p className="text-sm font-medium">{t(`chart.${c.id}`)}</p>
            <Chart
              title={t(`chart.${c.id}`)}
              points={points}
              value={c.value}
              hour={hour}
              setHour={setHour}
              format={(v) => n(v, 1)}
            />
          </div>
        ))}
        <p className="text-xs text-muted">{t('note')}</p>
      </div>
    </section>
  );
}
