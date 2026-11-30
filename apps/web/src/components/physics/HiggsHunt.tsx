'use client';

import {
  CMS_YEARS,
  FOUR_LEPTON_EVENTS,
  LEPTON_CHANNELS,
  type LeptonChannel,
  massHistogram,
} from '@science/physics';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { formatNumber } from '@/lib/format';

import { LabSlider } from './LabSlider';

const W = 640;
const H = 300;
const L = 34;
const R = 12;
const TOP = 30;
const B = 40;
const MIN = 70;
const MAX = 180;
/** Khối lượng boson Z và Higgs (GeV), làm tròn từ PDG 2024 */
const MARKS = [
  { id: 'z', mass: 91.2 },
  { id: 'higgs', mass: 125.2 },
] as const;
const x = (m: number) => L + ((m - MIN) / (MAX - MIN)) * (W - L - R);
const chip =
  'rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10';

const toggled = <T,>(list: readonly T[], item: T) =>
  list.includes(item) ? list.filter((v) => v !== item) : [...list, item];

/** Biểu đồ khối lượng 4 lepton từ dữ liệu thật của CMS: lọc năm, kiểu lepton, đổi độ rộng cột. */
export function HiggsHunt() {
  const t = useTranslations('physics.higgsHunt');
  const locale = useLocale();
  const [years, setYears] = useState<readonly number[]>(CMS_YEARS);
  const [channels, setChannels] = useState<readonly LeptonChannel[]>(LEPTON_CHANNELS);
  const [width, setWidth] = useState(3);
  const [marks, setMarks] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const n = (v: number) => formatNumber(v, locale);

  const events = FOUR_LEPTON_EVENTS.filter(
    (e) => years.includes(e.year) && channels.includes(e.channel)
  );
  const bins = massHistogram(events, { min: MIN, max: MAX, width });
  const inRange = bins.reduce((sum, b) => sum + b.count, 0);
  const top = Math.max(4, ...bins.map((b) => b.count));
  const y = (v: number) => TOP + (1 - v / top) * (H - TOP - B);
  const step = top > 20 ? 10 : top > 8 ? 5 : 2;
  const shown = hover === null ? undefined : bins[hover];

  return (
    <section
      aria-label={t('labTitle')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('years')}>
          <span className="hud-label mr-1 text-muted">{t('years')}</span>
          {CMS_YEARS.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={years.includes(v)}
              onClick={() => setYears(toggled(years, v))}
              className={chip}
            >
              {v}
            </button>
          ))}
        </div>
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label={t('channels')}
        >
          <span className="hud-label mr-1 text-muted">{t('channels')}</span>
          {LEPTON_CHANNELS.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={channels.includes(v)}
              onClick={() => setChannels(toggled(channels, v))}
              className={chip}
            >
              {t(`channel.${v}`)}
            </button>
          ))}
        </div>
      </div>
      <div className="grid items-end gap-4 sm:grid-cols-2">
        <LabSlider
          label={t('width')}
          text={`${n(width)} GeV`}
          min={1}
          max={10}
          step={1}
          value={width}
          onChange={(v) => {
            setWidth(v);
            setHover(null);
          }}
        />
        <button
          type="button"
          aria-pressed={marks}
          onClick={() => setMarks(!marks)}
          className={`${chip} justify-self-start`}
        >
          {t('marks')}
        </button>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-pan-y"
        role="img"
        aria-label={t('aria')}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const mass =
            MIN + ((((e.clientX - box.left) / box.width) * W - L) / (W - L - R)) * (MAX - MIN);
          const i = Math.floor((mass - MIN) / width);
          setHover(i >= 0 && i < bins.length ? i : null);
        }}
        onPointerLeave={() => setHover(null)}
      >
        {Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step).map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} style={{ stroke: 'var(--border)' }} />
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
        {bins.map((b, i) => {
          const right = x(Math.min(MAX, b.from + width));
          return (
            <g key={b.from}>
              <rect
                x={x(b.from) + 1}
                y={y(b.count)}
                width={Math.max(1, right - x(b.from) - 2)}
                height={y(0) - y(b.count)}
                style={{ fill: 'var(--accent)', opacity: hover === null || hover === i ? 1 : 0.5 }}
              />
              {/* Thanh sai số √N: cho thấy số đếm nhỏ dao động mạnh thế nào */}
              {b.count > 0 && (
                <line
                  x1={(x(b.from) + right) / 2}
                  x2={(x(b.from) + right) / 2}
                  y1={Math.max(2, y(b.count + Math.sqrt(b.count)))}
                  y2={y(b.count - Math.sqrt(b.count))}
                  style={{ stroke: 'var(--fg)' }}
                />
              )}
            </g>
          );
        })}
        {marks &&
          MARKS.map((m) => (
            <g key={m.id}>
              <line
                x1={x(m.mass)}
                x2={x(m.mass)}
                y1={16}
                y2={y(0)}
                style={{ stroke: 'var(--fg)', strokeDasharray: '4 3' }}
              />
              <text
                x={x(m.mass)}
                y={11}
                textAnchor="middle"
                style={{ fontSize: 12, fill: 'var(--fg)' }}
              >
                {t(`mark.${m.id}`)}
              </text>
            </g>
          ))}
        {[80, 100, 120, 140, 160, 180].map((m) => (
          <text
            key={m}
            x={x(m)}
            y={H - 22}
            textAnchor={m === MAX ? 'end' : 'middle'}
            className="tabular"
            style={{ fontSize: 11, fill: 'var(--muted)' }}
          >
            {m}
          </text>
        ))}
        <text x={W - R} y={H - 5} textAnchor="end" style={{ fontSize: 11, fill: 'var(--muted)' }}>
          {t('axis')}
        </text>
      </svg>
      <p className="tabular text-sm" aria-live="polite">
        {shown
          ? t('bin', {
              from: shown.from,
              to: Math.min(MAX, shown.from + width),
              n: shown.count,
            })
          : t('total', { shown: inRange, total: events.length })}
      </p>
      <p className="text-xs text-muted">{t('note')}</p>
    </section>
  );
}
