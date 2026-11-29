'use client';

import { Shuffle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import {
  combinatorialDiversity,
  ESTIMATED_REPERTOIRE_LOG10,
  rearrange,
  type Rearrangement,
  seeded,
  VDJ_SEGMENTS,
} from '@/lib/bio';
import { formatNumber } from '@/lib/format';

/** Màu loại đoạn gen; luôn có chữ V/D/J đi kèm */
const SEG_COLOR = { V: '#3b82f6', D: '#eab308', J: '#e0457b' } as const;
type Seg = keyof typeof SEG_COLOR;

/** Một hàng đoạn gen trên nhiễm sắc thể: n vạch, vạch được chọn sáng lên */
function Locus({ seg, n, chosen }: { seg: Seg; n: number; chosen: number | null }) {
  const W = 400;
  const gap = 2;
  const w = Math.min(14, (W - (n - 1) * gap) / n);
  return (
    <div className="flex items-center gap-2">
      <span className="w-5 font-mono text-sm font-semibold" style={{ color: SEG_COLOR[seg] }}>
        {seg}
      </span>
      <svg viewBox={`0 0 ${W} 22`} className="h-5 w-full max-w-[26rem]" aria-hidden>
        {Array.from({ length: n }, (_, i) => {
          const on = chosen === i + 1;
          return (
            <rect
              key={i}
              x={i * (w + gap)}
              y={on ? 0 : 5}
              width={w}
              height={on ? 22 : 12}
              rx={2}
              className="bio-mv"
              style={{
                fill: SEG_COLOR[seg],
                opacity: chosen === null ? 0.55 : on ? 1 : 0.22,
              }}
            />
          );
        })}
      </svg>
      <span className="tabular w-14 shrink-0 text-right font-mono text-xs text-muted">
        {chosen === null ? `×${n}` : `${seg}${chosen}`}
      </span>
    </div>
  );
}

/** Gen đã ghép: các đoạn được chọn nằm sát nhau, chỗ nối có vài nucleotide thêm ngẫu nhiên */
function Assembled({ parts, junction }: { parts: [Seg, number][]; junction: number[] }) {
  return (
    <svg viewBox="0 0 300 30" className="h-8 w-full max-w-xs" aria-hidden>
      {parts.map(([seg, n], i) => {
        const x = 4 + i * 92 + (i > 0 ? junction.slice(0, i).reduce((a, b) => a + b, 0) * 3 : 0);
        return (
          <g key={i}>
            {i > 0 &&
              Array.from({ length: junction[i - 1]! }, (_, k) => (
                <rect
                  key={k}
                  x={x - (junction[i - 1]! - k) * 3}
                  y={9}
                  width={2.4}
                  height={12}
                  style={{ fill: 'var(--muted)' }}
                />
              ))}
            <rect x={x} y={4} width={88} height={22} rx={5} style={{ fill: SEG_COLOR[seg] }} />
            <text
              x={x + 44}
              y={19}
              textAnchor="middle"
              style={{ fontSize: 12, fontWeight: 600, fill: '#fff' }}
            >
              {seg}
              {n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Ghép gen V(D)J (Tonegawa, Nobel 1987): mỗi tế bào B chọn ngẫu nhiên một đoạn V, D, J cho chuỗi nặng
 * và V, J cho chuỗi nhẹ, rồi cắt bỏ phần ở giữa. Vài trăm đoạn gen cho ra hàng triệu tổ hợp.
 */
export function VdjBuilder() {
  const t = useTranslations('biology.antibody.vdj');
  const locale = useLocale();
  const [count, setCount] = useState(0);
  const [r, setR] = useState<Rearrangement | null>(null);
  const [junction, setJunction] = useState<number[]>([0, 0]);
  const div = useMemo(() => combinatorialDiversity(), []);
  const n = (v: number) => formatNumber(v, locale);

  const build = () => {
    const rnd = seeded(count * 7919 + 17);
    setR(rearrange(rnd));
    setJunction([1 + Math.floor(rnd() * 4), 1 + Math.floor(rnd() * 4)]);
    setCount((c) => c + 1);
  };
  const h = VDJ_SEGMENTS.heavy;
  const light = r?.light.locus ?? 'kappa';
  const L = VDJ_SEGMENTS[light];

  return (
    <section
      aria-label={t('title')}
      className="hud-frame grid gap-6 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
    >
      <div className="space-y-5">
        <div className="space-y-1.5">
          <p className="hud-label text-muted">{t('heavy')}</p>
          <Locus seg="V" n={h.V} chosen={r?.heavy.V ?? null} />
          <Locus seg="D" n={h.D} chosen={r?.heavy.D ?? null} />
          <Locus seg="J" n={h.J} chosen={r?.heavy.J ?? null} />
        </div>
        <div className="space-y-1.5">
          <p className="hud-label text-muted">{t('light', { locus: t(`locus.${light}`) })}</p>
          <Locus seg="V" n={L.V} chosen={r?.light.V ?? null} />
          <Locus seg="J" n={L.J} chosen={r?.light.J ?? null} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={build}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-bg"
          >
            <Shuffle className="size-4" aria-hidden />
            {count ? t('again') : t('build')}
          </button>
          <span className="text-sm text-muted" aria-live="polite">
            {count ? t('count', { n: count }) : t('hint')}
          </span>
        </div>
        {r && (
          <div className="space-y-2 rounded-2xl border border-border bg-bg p-3">
            <p className="text-sm font-medium">{t('result')}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="w-24 text-xs text-muted">{t('heavyShort')}</span>
              <Assembled
                parts={[
                  ['V', r.heavy.V],
                  ['D', r.heavy.D],
                  ['J', r.heavy.J],
                ]}
                junction={junction}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="w-24 text-xs text-muted">{t('lightShort')}</span>
              <Assembled
                parts={[
                  ['V', r.light.V],
                  ['J', r.light.J],
                ]}
                junction={[junction[0]!]}
              />
            </div>
            <p className="text-xs text-muted">{t('junctionNote')}</p>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <p className="hud-label text-muted">{t('mathTitle')}</p>
        <dl className="space-y-2 text-sm">
          <div className="rounded-2xl border border-border p-3">
            <dt className="text-muted">{t('heavyCombos')}</dt>
            <dd className="tabular font-mono">
              {h.V} × {h.D} × {h.J} = <strong>{n(div.heavy)}</strong>
            </dd>
          </div>
          <div className="rounded-2xl border border-border p-3">
            <dt className="text-muted">{t('lightCombos')}</dt>
            <dd className="tabular font-mono">
              {VDJ_SEGMENTS.kappa.V} × {VDJ_SEGMENTS.kappa.J} + {VDJ_SEGMENTS.lambda.V} ×{' '}
              {VDJ_SEGMENTS.lambda.J} = <strong>{n(div.light)}</strong>
            </dd>
          </div>
          <div className="rounded-2xl border border-border p-3">
            <dt className="text-muted">{t('pairs')}</dt>
            <dd className="tabular font-mono">
              {n(div.heavy)} × {n(div.light)} ≈{' '}
              <strong>{n(Math.round(div.pairs / 1e5) / 10)}</strong> {t('million')}
            </dd>
          </div>
          <div className="rounded-2xl border border-accent/50 bg-accent/5 p-3">
            <dt className="text-muted">{t('withJunction')}</dt>
            <dd>
              <strong className="font-mono">
                &gt; 10<sup>{ESTIMATED_REPERTOIRE_LOG10}</sup>
              </strong>{' '}
              {t('withJunctionText')}
            </dd>
          </div>
        </dl>
        <p className="text-sm text-muted">
          {t('genes', {
            n:
              h.V +
              h.D +
              h.J +
              VDJ_SEGMENTS.kappa.V +
              VDJ_SEGMENTS.kappa.J +
              VDJ_SEGMENTS.lambda.V +
              VDJ_SEGMENTS.lambda.J,
          })}
        </p>
      </div>
      <p className="text-xs text-muted lg:col-span-2">{t('note')}</p>
    </section>
  );
}
