'use client';

import {
  fringeSpacing,
  sampleHit,
  SCREEN_HALF_MM,
  SLIT_DEFAULT,
  SLIT_MODES,
  SLIT_RANGE,
  type SlitMode,
  slitPattern,
} from '@science/physics';
import { RotateCcw } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { formatNumber } from '@/lib/format';

import { LabSlider } from './LabSlider';

const W = 600;
const SCREEN_H = 90;
const CHART_TOP = 104;
const CHART_H = 110;
const H = CHART_TOP + CHART_H + 22;
const BINS = 100;
const MAX_HITS = 5000;
const BIN_MM = (2 * SCREEN_HALF_MM) / BINS;
const xOf = (mm: number) => ((mm + SCREEN_HALF_MM) / (2 * SCREEN_HALF_MM)) * W;
const chip =
  'rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 aria-pressed:border-accent aria-pressed:bg-accent/10';

/** Một hạt chạm màn: vị trí ngang (mm) và độ cao ngẫu nhiên (0–1) để các chấm không đè lên nhau */
type Hit = readonly [x: number, y: number];

/** Khe Young từng hạt: mỗi hạt để lại một chấm ở vị trí ngẫu nhiên, nhiều hạt mới hiện ra vân. */
export function DoubleSlit() {
  const t = useTranslations('physics.quantum.slit');
  const locale = useLocale();
  const [setup, setSetup] = useState(SLIT_DEFAULT);
  const [mode, setMode] = useState<SlitMode>('both');
  const [hits, setHits] = useState<readonly Hit[]>([]);
  const n = (v: number, d = 0) => formatNumber(Number(v.toFixed(d)), locale);

  const fire = (count: number) => {
    const fresh = Array.from({ length: Math.min(count, MAX_HITS - hits.length) }, (): Hit => [
      sampleHit(setup, mode, Math.random),
      Math.random(),
    ]);
    setHits([...hits, ...fresh]);
  };

  const bins = useMemo(() => {
    const out = new Array<number>(BINS).fill(0);
    for (const [x] of hits)
      out[Math.min(BINS - 1, Math.floor((x + SCREEN_HALF_MM) / BIN_MM))]! += 1;
    return out;
  }, [hits]);
  const curve = useMemo(
    () =>
      Array.from({ length: 401 }, (_, i) => {
        const x = -SCREEN_HALF_MM + (i / 400) * 2 * SCREEN_HALF_MM;
        return [x, slitPattern(setup, mode, x)] as const;
      }),
    [setup, mode]
  );
  // Đổi xác suất tương đối thành số hạt kỳ vọng mỗi cột để so thẳng với biểu đồ cột
  const total = curve.reduce((sum, [, p]) => sum + p, 0) / curve.length;
  const peak = hits.length / (BINS * total);
  const top = Math.max(1, peak, ...bins);
  const yOf = (v: number) => CHART_TOP + (1 - v / top) * CHART_H;
  const height = hits.length ? peak : 1;

  return (
    <section
      aria-label={t('title')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('mode')}>
        <span className="hud-label mr-1 text-muted">{t('mode')}</span>
        {SLIT_MODES.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={m === mode}
            onClick={() => {
              setMode(m);
              setHits([]);
            }}
            className={chip}
          >
            {t(`modes.${m}`)}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {(['wavelength', 'separation'] as const).map((k) => (
          <LabSlider
            key={k}
            label={t(k)}
            text={`${n(setup[k])} ${k === 'wavelength' ? 'nm' : 'µm'}`}
            {...SLIT_RANGE[k]}
            value={setup[k]}
            onChange={(v) => {
              setSetup({ ...setup, [k]: v });
              setHits([]);
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {[1, 100, 1000].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => fire(c)}
            disabled={hits.length >= MAX_HITS}
            className={chip}
          >
            {t('fire', { n: c })}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setHits([])}
          disabled={!hits.length}
          className={`${chip} inline-flex items-center gap-1`}
        >
          <RotateCcw className="size-3.5" aria-hidden /> {t('reset')}
        </button>
        <span className="tabular text-sm text-muted" aria-live="polite">
          {t('count', { n: hits.length, max: MAX_HITS })}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={t('aria')}>
        <rect
          width={W}
          height={SCREEN_H}
          rx={6}
          style={{ fill: 'var(--bg)', stroke: 'var(--border)' }}
        />
        <path
          d={hits
            .map(([x, y]) => `M${xOf(x).toFixed(1)} ${(4 + y * (SCREEN_H - 8)).toFixed(1)}h0`)
            .join('')}
          style={{ stroke: 'var(--accent)', strokeWidth: 2.4, strokeLinecap: 'round' }}
        />
        {bins.map((v, i) =>
          v ? (
            <rect
              key={i}
              x={(i * W) / BINS}
              y={yOf(v)}
              width={W / BINS - 1}
              height={CHART_TOP + CHART_H - yOf(v)}
              style={{ fill: 'color-mix(in oklch, var(--accent) 45%, transparent)' }}
            />
          ) : null
        )}
        <path
          d={curve
            .map(
              ([x, p], i) => `${i ? 'L' : 'M'}${xOf(x).toFixed(1)} ${yOf(p * height).toFixed(1)}`
            )
            .join('')}
          style={{ fill: 'none', stroke: 'var(--fg)', strokeWidth: 1.5 }}
        />
        <line
          x1={0}
          x2={W}
          y1={CHART_TOP + CHART_H}
          y2={CHART_TOP + CHART_H}
          style={{ stroke: 'var(--border)' }}
        />
        {[-20, -10, 0, 10, 20].map((mm) => (
          <text
            key={mm}
            x={xOf(mm)}
            y={H - 6}
            textAnchor="middle"
            className="tabular"
            style={{ fontSize: 11, fill: 'var(--muted)' }}
          >
            {n(mm)} mm
          </text>
        ))}
      </svg>
      <p className="text-sm">
        {mode === 'both' ? t('spacing', { mm: n(fringeSpacing(setup), 1) }) : t(`explain.${mode}`)}
      </p>
      <p className="text-xs text-muted">{t('note')}</p>
    </section>
  );
}
