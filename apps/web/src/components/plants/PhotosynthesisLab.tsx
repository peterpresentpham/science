'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { cn, formatNumber } from '@/lib/format';
import {
  type LeafType,
  LIGHT_COLORS,
  type LightColor,
  lightCompensation,
  limitingFactor,
  PHOTO_DEFAULT,
  PHOTO_FACTORS,
  PHOTO_RANGE,
  photoCurve,
  type PhotoFactor,
  type PhotoInput,
  photosynthesis,
} from '@/lib/plants';
import { setUrlParams, useUrlParam } from '@/lib/url-state';

const LEAVES: readonly LeafType[] = ['sun', 'shade'];
const PRESETS: Readonly<Record<string, Pick<PhotoInput, PhotoFactor>>> = {
  night: { light: 0, co2: 420, temp: 22 },
  corner: { light: 10, co2: 420, temp: 25 },
  window: { light: 150, co2: 420, temp: 25 },
  noon: { light: 1500, co2: 420, temp: 28 },
  greenhouse: { light: 1000, co2: 1000, temp: 28 },
  heat: { light: 1500, co2: 420, temp: 42 },
};

const W = 600;
const H = 260;
const L = 40;
const R = 14;
const TOP = 14;
const B = 34;
const Y_MIN = -5;
const Y_MAX = 35;
const y = (v: number) =>
  TOP + (1 - (Math.max(Y_MIN, Math.min(Y_MAX, v)) - Y_MIN) / (Y_MAX - Y_MIN)) * (H - TOP - B);

const chip =
  'rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10';

/** Đọc một yếu tố từ URL, ngoài khoảng thì dùng mặc định */
function parseFactor(f: PhotoFactor, v: string | null) {
  const n = Number(v);
  const { min, max } = PHOTO_RANGE[f];
  return v !== null && v !== '' && n >= min && n <= max ? n : PHOTO_DEFAULT[f];
}

/**
 * "Nhà máy lá": chỉnh ánh sáng, CO₂, nhiệt độ, màu sáng và loại lá; xem lá lãi hay lỗ CO₂, yếu tố nào
 * đang kìm lại và đường đáp ứng theo từng yếu tố. Mọi lựa chọn nằm trên URL.
 */
export function PhotosynthesisLab() {
  const t = useTranslations('plants.photo');
  const locale = useLocale();
  const [light] = useUrlParam('light');
  const [co2] = useUrlParam('co2');
  const [temp] = useUrlParam('temp');
  const [colorParam] = useUrlParam('color');
  const [leafParam] = useUrlParam('leaf');
  const [axis, setAxis] = useState<PhotoFactor>('light');
  const [hover, setHover] = useState<number | null>(null);

  const color = LIGHT_COLORS.find((c) => c === colorParam) ?? PHOTO_DEFAULT.color;
  const leaf = LEAVES.find((l) => l === leafParam) ?? PHOTO_DEFAULT.leaf;
  const input: PhotoInput = {
    light: parseFactor('light', light),
    co2: parseFactor('co2', co2),
    temp: parseFactor('temp', temp),
    color,
    leaf,
  };
  const result = photosynthesis(input);
  const limit = limitingFactor(input);
  const breakEven = lightCompensation(input);
  const curve = photoCurve(input, axis);

  const set = (patch: Partial<PhotoInput>) =>
    setUrlParams(
      Object.fromEntries(
        Object.entries(patch).map(([k, v]) => [
          k,
          v === PHOTO_DEFAULT[k as keyof PhotoInput] ? null : String(v),
        ])
      )
    );
  const n = (v: number, digits = 1) => formatNumber(Number(v.toFixed(digits)), locale);
  const signed = (v: number) => `${v > 0.05 ? '+' : ''}${n(v)}`;
  const { min, max } = PHOTO_RANGE[axis];
  const x = (v: number) => L + ((v - min) / (max - min)) * (W - L - R);
  const path = curve
    .map((p, i) => `${i ? 'L' : 'M'}${x(p.value).toFixed(1)} ${y(p.net).toFixed(1)}`)
    .join('');
  const point = hover === null ? { value: input[axis], net: result.net } : curve[hover]!;
  const state = result.net > 0.1 ? 'gain' : result.net < -0.1 ? 'loss' : 'even';

  return (
    <section
      aria-label={t('labTitle')}
      className="hud-frame space-y-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('presets')}>
        <span className="hud-label mr-1 text-muted">{t('presets')}</span>
        {Object.entries(PRESETS).map(([id, p]) => (
          <button
            key={id}
            type="button"
            aria-pressed={PHOTO_FACTORS.every((f) => input[f] === p[f])}
            onClick={() => set(p)}
            className={chip}
          >
            {t(`preset.${id}`)}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="space-y-4">
          {PHOTO_FACTORS.map((f) => (
            <label key={f} className="block space-y-1 text-sm">
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-medium">{t(`factor.${f}`)}</span>
                <span className="tabular font-mono text-xs text-muted">
                  {n(input[f], 0)} {t(`unit.${f}`)}
                </span>
              </span>
              <input
                type="range"
                {...PHOTO_RANGE[f]}
                value={input[f]}
                onChange={(e) => set({ [f]: Number(e.target.value) })}
                className="w-full accent-[var(--accent)]"
              />
            </label>
          ))}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('color')}>
            <span className="hud-label mr-1 text-muted">{t('color')}</span>
            {LIGHT_COLORS.map((c: LightColor) => (
              <button
                key={c}
                type="button"
                aria-pressed={c === color}
                onClick={() => set({ color: c })}
                className={chip}
              >
                {t(`colors.${c}`)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('leaf')}>
            <span className="hud-label mr-1 text-muted">{t('leaf')}</span>
            {LEAVES.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={l === leaf}
                onClick={() => set({ leaf: l })}
                className={chip}
              >
                {t(`leaves.${l}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2 rounded-2xl border border-border bg-bg p-4" aria-live="polite">
            <p className="hud-label text-muted">{t('net')}</p>
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="tabular font-display text-4xl font-semibold">
                {signed(result.net)}
              </span>
              <span className="text-sm text-muted">{t('netUnit')}</span>
            </p>
            <p className="font-medium">{t(`state.${state}`)}</p>
            <p className="text-sm">
              {limit
                ? t(`limit.${limit.factor}${limit.direction > 0 ? 'Up' : 'Down'}`)
                : t('limit.none')}
            </p>
            <p className="text-sm text-muted">
              {t('respiration', { v: n(result.respiration) })}{' '}
              {breakEven === null ? t('breakEvenNone') : t('breakEven', { v: n(breakEven, 0) })}
            </p>
          </div>

          <div className="space-y-2">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label={t('axis')}
            >
              <span className="hud-label mr-1 text-muted">{t('axis')}</span>
              {PHOTO_FACTORS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={f === axis}
                  onClick={() => {
                    setAxis(f);
                    setHover(null);
                  }}
                  className={chip}
                >
                  {t(`factor.${f}`)}
                </button>
              ))}
            </div>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="h-auto w-full touch-pan-y"
              role="img"
              aria-label={t('chartAria', { factor: t(`factor.${axis}`) })}
              onPointerMove={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                const px = ((e.clientX - box.left) / box.width) * W;
                const k = Math.round(((px - L) / (W - L - R)) * (curve.length - 1));
                setHover(Math.max(0, Math.min(curve.length - 1, k)));
              }}
              onPointerLeave={() => setHover(null)}
            >
              <rect
                x={L}
                y={y(0)}
                width={W - L - R}
                height={y(Y_MIN) - y(0)}
                style={{ fill: 'color-mix(in oklch, var(--danger) 10%, transparent)' }}
              />
              {[0, 10, 20, 30].map((v) => (
                <g key={v}>
                  <line
                    x1={L}
                    x2={W - R}
                    y1={y(v)}
                    y2={y(v)}
                    style={{ stroke: v === 0 ? 'var(--muted)' : 'var(--border)' }}
                  />
                  <text
                    x={L - 6}
                    y={y(v) + 4}
                    textAnchor="end"
                    className="tabular"
                    style={{ fontSize: 11, fill: 'var(--muted)' }}
                  >
                    {v}
                  </text>
                </g>
              ))}
              {[0, 0.25, 0.5, 0.75, 1].map((k) => (
                <text
                  key={k}
                  x={x(min + k * (max - min))}
                  y={H - 18}
                  textAnchor={k === 1 ? 'end' : 'middle'}
                  className="tabular"
                  style={{ fontSize: 11, fill: 'var(--muted)' }}
                >
                  {n(min + k * (max - min), 0)}
                </text>
              ))}
              <text
                x={W - R}
                y={H - 4}
                textAnchor="end"
                style={{ fontSize: 11, fill: 'var(--muted)' }}
              >
                {t(`factor.${axis}`)} ({t(`unit.${axis}`)})
              </text>
              <path
                d={path}
                style={{
                  fill: 'none',
                  stroke: 'var(--accent)',
                  strokeWidth: 2,
                  strokeLinejoin: 'round',
                }}
              />
              {hover !== null && (
                <line
                  x1={x(point.value)}
                  x2={x(point.value)}
                  y1={TOP}
                  y2={H - B}
                  style={{ stroke: 'var(--muted)', strokeDasharray: '3 3' }}
                />
              )}
              <circle
                cx={x(point.value)}
                cy={y(point.net)}
                r={5}
                style={{ fill: 'var(--accent)', stroke: 'var(--surface)', strokeWidth: 2 }}
              />
            </svg>
            <p className={cn('tabular text-sm', hover === null && 'text-muted')}>
              {t('readout', {
                x: `${n(point.value, 0)} ${t(`unit.${axis}`)}`,
                y: signed(point.net),
              })}
            </p>
          </div>
        </div>
      </div>
      <p className="text-xs text-muted">{t('note')}</p>
    </section>
  );
}
