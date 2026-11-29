'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { binomialPmf, chanceRange, simulateGuesses } from '@/lib/astro';
import { formatNumber } from '@/lib/format';

const P = 1 / 3;
const SIZES = [30, 116, 500] as const;

/**
 * Đoán mò được bao nhiêu? Mỗi lần thử, nhà chiêm tinh chọn 1 trong 3 hồ sơ tính cách cho một lá số
 * (cách làm của Carlson 1985). Vẽ phân phối số lần trúng nếu chỉ đoán mò, vùng 95% may rủi, và cho người
 * xem tự "đoán mò" để thấy kết quả rơi vào đâu.
 */
export function ChanceTest() {
  const t = useTranslations('astronomy.tests.chance');
  const locale = useLocale();
  const [n, setN] = useState<number>(116);
  const [runs, setRuns] = useState<number[]>([]);
  const pmf = binomialPmf(n, P);
  const [lo, hi] = chanceRange(n, P);
  const max = Math.max(...pmf);
  const pct = (k: number) => formatNumber(Math.round((k / n) * 1000) / 10, locale);
  const last = runs.at(-1);

  const W = 600;
  const H = 180;
  const bw = W / (n + 1);
  const xOf = (k: number) => (k + 0.5) * bw;

  return (
    <section
      aria-label={t('title')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label={t('size')} className="flex flex-wrap gap-1.5">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={n === s}
              onClick={() => {
                setN(s);
                setRuns([]);
              }}
              className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
            >
              {t('sizeN', { n: s })}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setRuns((r) => [...r.slice(-19), simulateGuesses(n, P)])}
          className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-bg outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t('guess')}
        </button>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H + 28}`}
        className="h-auto w-full"
        role="img"
        aria-label={t('aria', { n, lo, hi })}
      >
        <rect
          x={xOf(lo) - bw / 2}
          y={0}
          width={(hi - lo + 1) * bw}
          height={H}
          style={{ fill: 'color-mix(in oklch, var(--accent) 10%, transparent)' }}
        />
        {pmf.map((v, k) => {
          const h = (v / max) * (H - 10);
          return (
            <rect
              key={k}
              x={k * bw + Math.min(1, bw * 0.15)}
              y={H - h}
              width={Math.max(bw - 2 * Math.min(1, bw * 0.15), 0.5)}
              height={h}
              style={{ fill: k >= lo && k <= hi ? 'var(--accent)' : 'var(--muted)', opacity: 0.8 }}
            />
          );
        })}
        <line x1={0} x2={W} y1={H} y2={H} style={{ stroke: 'var(--border)' }} />
        {runs.map((r, i) => (
          <circle
            key={i}
            cx={xOf(r)}
            cy={H - 6 - runs.slice(0, i).filter((q) => q === r).length * 9}
            r={4}
            style={{
              fill: i === runs.length - 1 ? 'var(--fg)' : 'var(--surface)',
              stroke: 'var(--fg)',
              strokeWidth: 1.5,
            }}
          />
        ))}
        {[0, lo, Math.round(n * P), hi, n].map((k, i) => (
          <text
            key={i}
            x={Math.min(Math.max(xOf(k), 8), W - 8)}
            y={H + 18}
            textAnchor="middle"
            style={{ fontSize: 12, fill: 'var(--muted)' }}
          >
            {k}
          </text>
        ))}
      </svg>

      <p aria-live="polite" className="text-sm">
        {t('range', { n, lo, hi, loP: pct(lo), hiP: pct(hi) })}{' '}
        {last !== undefined && t('yours', { k: last, p: pct(last) })}
      </p>
      <p className="text-sm text-muted">{t('note')}</p>
    </section>
  );
}
