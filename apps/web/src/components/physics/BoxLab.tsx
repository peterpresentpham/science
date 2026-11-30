'use client';

import { boxDensity, boxEnergy, boxWavelength } from '@science/physics';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { formatNumber } from '@/lib/format';

import { LabSlider } from './LabSlider';

const W = 600;
const H = 300;
const L = 70;
const R = 20;
const LEVELS = [1, 2, 3, 4, 5] as const;
const BASE = H - 16;
/** Vị trí mức n, tính theo E₅ để năm mức luôn vừa khung */
const yOf = (n: number) => BASE - ((n * n) / 25) * (H - 60);

/** Hạt trong hộp: chọn chiều dài hộp và mức năng lượng, xem xác suất và ánh sáng phát ra khi xuống mức. */
export function BoxLab() {
  const t = useTranslations('physics.quantum.box');
  const locale = useLocale();
  const [length, setLength] = useState(0.7);
  const [level, setLevel] = useState(2);
  const n = (v: number, d = 2) => formatNumber(Number(v.toFixed(d)), locale);
  const x = (u: number) => L + u * (W - L - R);
  const base = yOf(level);
  const wave = Array.from({ length: 201 }, (_, i) => {
    const u = i / 200;
    return `${i ? 'L' : 'M'}${x(u).toFixed(1)} ${(base - boxDensity(level, u) * 16).toFixed(1)}`;
  }).join('');
  const nm = level > 1 ? boxWavelength(level, level - 1, length) : null;
  const band = nm === null ? null : nm < 380 ? 'uv' : nm > 750 ? 'ir' : 'visible';

  return (
    <section
      aria-label={t('title')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <LabSlider
          label={t('length')}
          text={`${n(length)} nm`}
          min={0.3}
          max={2}
          step={0.05}
          value={length}
          onChange={setLength}
        />
        <LabSlider
          label={t('level')}
          text={`n = ${level}`}
          min={1}
          max={5}
          step={1}
          value={level}
          onChange={setLevel}
        />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={t('aria')}>
        {[x(0), x(1)].map((wall) => (
          <line
            key={wall}
            x1={wall}
            x2={wall}
            y1={4}
            y2={BASE}
            style={{ stroke: 'var(--fg)', strokeWidth: 3 }}
          />
        ))}
        {LEVELS.map((k) => (
          <g key={k}>
            <line
              x1={x(0)}
              x2={x(1)}
              y1={yOf(k)}
              y2={yOf(k)}
              style={{
                stroke: k === level ? 'var(--accent)' : 'var(--border)',
                strokeWidth: k === level ? 2 : 1,
              }}
            />
            {/* Hai mức thấp nhất gần nhau: so le nhãn để không chồng chữ */}
            <text
              x={L - 8}
              y={yOf(k) + (k === 1 ? 9 : 2)}
              textAnchor="end"
              className="tabular"
              style={{ fontSize: 11, fill: k === level ? 'var(--fg)' : 'var(--muted)' }}
            >
              {n(boxEnergy(k, length))} eV
            </text>
          </g>
        ))}
        <path
          d={`${wave}L${x(1)} ${base}L${x(0)} ${base}Z`}
          style={{
            fill: 'color-mix(in oklch, var(--accent) 25%, transparent)',
            stroke: 'var(--accent)',
            strokeWidth: 1.5,
          }}
        />
      </svg>
      <p className="text-sm" aria-live="polite">
        {t('energy', { n: level, e: n(boxEnergy(level, length)) })}{' '}
        {nm === null || band === null
          ? t('ground')
          : t('photon', { to: level - 1, nm: n(nm, 0), band: t(`band.${band}`) })}
      </p>
      <p className="text-xs text-muted">{t('note')}</p>
    </section>
  );
}
