'use client';

import { tunnelProbability } from '@science/physics';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { formatNumber } from '@/lib/format';
import { formatSci } from '@/lib/physics';

import { LabSlider } from './LabSlider';

const W = 600;
const H = 210;
const L = 52;
const R = 12;
const TOP = 10;
const B = 34;
const MAX_WIDTH = 1.5;
/** Trục dọc là thang log: từ 1 xuống 10⁻¹² */
const DECADES = 12;
const x = (w: number) => L + (w / MAX_WIDTH) * (W - L - R);
const y = (p: number) => TOP + (Math.min(DECADES, -Math.log10(p)) / DECADES) * (H - TOP - B);

/** Xuyên hầm: electron đi qua rào cao hơn năng lượng của nó; xác suất giảm rất nhanh khi rào dày lên. */
export function TunnelLab() {
  const t = useTranslations('physics.quantum.tunnel');
  const locale = useLocale();
  const [energy, setEnergy] = useState(1);
  const [barrier, setBarrier] = useState(2);
  const [width, setWidth] = useState(0.5);
  const n = (v: number) => formatNumber(Number(v.toFixed(2)), locale);
  const p = tunnelProbability(energy, barrier, width);
  const curve = Array.from({ length: 151 }, (_, i) => {
    const w = (i / 150) * MAX_WIDTH;
    const at = w === 0 ? 1 : tunnelProbability(energy, barrier, w);
    return `${i ? 'L' : 'M'}${x(w).toFixed(1)} ${y(at).toFixed(1)}`;
  }).join('');

  return (
    <section
      aria-label={t('title')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <LabSlider
          label={t('energy')}
          text={`${n(energy)} eV`}
          min={0.1}
          max={6}
          step={0.1}
          value={energy}
          onChange={setEnergy}
        />
        <LabSlider
          label={t('barrier')}
          text={`${n(barrier)} eV`}
          min={0.5}
          max={6}
          step={0.1}
          value={barrier}
          onChange={setBarrier}
        />
        <LabSlider
          label={t('width')}
          text={`${n(width)} nm`}
          min={0.05}
          max={MAX_WIDTH}
          step={0.05}
          value={width}
          onChange={setWidth}
        />
      </div>
      <div aria-live="polite">
        <p className="hud-label text-muted">{t('chance')}</p>
        <p className="tabular font-display text-3xl font-semibold">
          {p >= 0.01 ? `${n(p * 100)}%` : formatSci(p, locale)}
        </p>
        <p className="text-sm">{t(energy < barrier ? 'below' : 'above')}</p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={t('aria')}>
        {[0, 3, 6, 9, 12].map((d) => (
          <g key={d}>
            <line
              x1={L}
              x2={W - R}
              y1={y(10 ** -d)}
              y2={y(10 ** -d)}
              style={{ stroke: 'var(--border)' }}
            />
            <text
              x={L - 6}
              y={y(10 ** -d) + 4}
              textAnchor="end"
              className="tabular"
              style={{ fontSize: 11, fill: 'var(--muted)' }}
            >
              {d === 0 ? '1' : formatSci(10 ** -d, locale)}
            </text>
          </g>
        ))}
        {[0, 0.5, 1, 1.5].map((w) => (
          <text
            key={w}
            x={x(w)}
            y={H - 18}
            textAnchor={w === MAX_WIDTH ? 'end' : 'middle'}
            className="tabular"
            style={{ fontSize: 11, fill: 'var(--muted)' }}
          >
            {n(w)}
          </text>
        ))}
        <text x={W - R} y={H - 4} textAnchor="end" style={{ fontSize: 11, fill: 'var(--muted)' }}>
          {t('width')} (nm)
        </text>
        <path d={curve} style={{ fill: 'none', stroke: 'var(--accent)', strokeWidth: 2 }} />
        <circle
          cx={x(width)}
          cy={y(p)}
          r={5}
          style={{ fill: 'var(--accent)', stroke: 'var(--surface)', strokeWidth: 2 }}
        />
      </svg>
      <p className="text-xs text-muted">{t('note')}</p>
    </section>
  );
}
