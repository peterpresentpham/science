'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import {
  antibodiesAt,
  COURSE_STEP,
  type Exposure,
  GERM_COLOR,
  infectionCourse,
  SYMPTOM_LOG10,
} from '@/lib/bio';
import { cn, formatNumber } from '@/lib/format';

type First = 'infection' | 'vaccine' | 'none';
const FIRSTS: readonly First[] = ['infection', 'vaccine', 'none'];
/** Khoảng cách giữa hai lần gặp (ngày) và khoá chuỗi tương ứng */
const GAPS = [
  { days: 60, key: 'm2' },
  { days: 182, key: 'm6' },
  { days: 365, key: 'y1' },
  { days: 5 * 365, key: 'y5' },
  { days: 20 * 365, key: 'y20' },
] as const;
const WINDOW = 45;
const TABLE_DAYS = [0, 3, 7, 10, 14, 21, 30, 45];

const AB_COLOR = 'var(--bio-adaptive)';
const W = 820;
const PANEL_W = 340;
const GAP_W = W - 2 * PANEL_W - 56;
const LEFT = 44;
const panelX = (p: 0 | 1) => LEFT + p * (PANEL_W + GAP_W);
const AB_TOP = 14;
const AB_H = 170;
const AB_MAX = 14;
const P_TOP = AB_TOP + AB_H + 46;
const P_H = 96;
const P_MAX = 6;
const H = P_TOP + P_H + 30;

const dx = (p: 0 | 1, s: number) => panelX(p) + (s / WINDOW) * PANEL_W;
const abY = (v: number) => AB_TOP + AB_H - (Math.min(v, AB_MAX) / AB_MAX) * AB_H;
const pY = (v: number) => P_TOP + P_H - (Math.max(0, Math.min(v, P_MAX)) / P_MAX) * P_H;

function pathOf(points: [number, number][]) {
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
}

interface Panel {
  start: number;
  /** Lần gặp ở ô này là gì (null: chưa từng gặp) */
  kind: Exposure['kind'] | null;
  index: number;
}

/**
 * Lần 1, lần 2: chọn lần đầu là nhiễm bệnh, tiêm vaccine hay chưa từng gặp; chọn khoảng cách; xem
 * kháng thể (IgM, IgG) và mầm bệnh ở hai cửa sổ 45 ngày sau mỗi lần gặp.
 */
export function MemoryLab() {
  const t = useTranslations('biology.memory');
  const locale = useLocale();
  const [first, setFirst] = useState<First>('infection');
  const [gapIdx, setGapIdx] = useState(2);
  const [hover, setHover] = useState<{ p: 0 | 1; s: number } | null>(null);
  const gap = GAPS[gapIdx]!;

  const { exposures, panels } = useMemo(() => {
    const ex: Exposure[] =
      first === 'none'
        ? [{ day: gap.days, kind: 'infection' }]
        : [
            { day: 0, kind: first },
            { day: gap.days, kind: 'infection' },
          ];
    const ps: [Panel, Panel] = [
      { start: 0, kind: first === 'none' ? null : first, index: 0 },
      { start: gap.days, kind: 'infection', index: first === 'none' ? 0 : 1 },
    ];
    return { exposures: ex, panels: ps };
  }, [first, gap.days]);

  const data = useMemo(
    () =>
      panels.map((pn) => {
        const samples = Array.from({ length: WINDOW * 2 + 1 }, (_, i) => i / 2);
        const ab = samples.map((s) => antibodiesAt(exposures, pn.start + s));
        const course =
          pn.kind === 'infection' ? infectionCourse(exposures, pn.index, WINDOW) : null;
        return { samples, ab, course };
      }),
    [exposures, panels]
  );

  const fmt = (v: number, d = 1) => formatNumber(Math.round(v * 10 ** d) / 10 ** d, locale, d);
  const pathogenAt = (p: 0 | 1, s: number) => {
    const c = data[p]!.course;
    if (!c) return null;
    return c.pathogen[Math.round(s / COURSE_STEP)] ?? null;
  };
  const summary = (p: 0 | 1) => {
    const pn = panels[p];
    const c = data[p]!.course;
    if (pn.kind === null) return t('summary.none');
    if (pn.kind === 'vaccine') return t('summary.vaccine');
    if (!c) return '';
    return c.sickDays > 0
      ? t('summary.sick', { days: c.sickDays, cleared: fmt(c.clearedDay ?? WINDOW, 0) })
      : t('summary.fine', { cleared: fmt(c.clearedDay ?? WINDOW, 0) });
  };
  const abAtSecond = antibodiesAt(exposures, gap.days);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * W;
    for (const p of [0, 1] as const) {
      if (x >= panelX(p) && x <= panelX(p) + PANEL_W) {
        setHover({ p, s: Math.round(((x - panelX(p)) / PANEL_W) * WINDOW * 2) / 2 });
        return;
      }
    }
    setHover(null);
  };

  const hoverText = (() => {
    if (!hover) return t('chart.hint');
    const a = data[hover.p]!.ab[hover.s * 2]!;
    const pg = pathogenAt(hover.p, hover.s);
    return t('chart.readout', {
      n: hover.p + 1,
      day: fmt(hover.s, hover.s % 1 ? 1 : 0),
      igm: fmt(a.igm),
      igg: fmt(a.igg),
      germ: pg === null ? t('chart.noGerm') : fmt(pg),
    });
  })();

  return (
    <section
      aria-label={t('labTitle')}
      className="hud-frame space-y-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <div role="group" aria-label={t('firstLabel')} className="space-y-1.5">
          <p className="hud-label text-muted">{t('firstLabel')}</p>
          <div className="flex flex-wrap gap-1.5">
            {FIRSTS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={f === first}
                onClick={() => setFirst(f)}
                className="rounded-full border border-border px-3 py-1.5 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
              >
                {t(`first.${f}`)}
              </button>
            ))}
          </div>
        </div>
        <label className="min-w-56 flex-1 space-y-1.5">
          <span className="hud-label block text-muted">
            {t('gapLabel')}: <span className="text-fg">{t(`gap.${gap.key}`)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={GAPS.length - 1}
            step={1}
            value={gapIdx}
            onChange={(e) => setGapIdx(Number(e.target.value))}
            aria-valuetext={t(`gap.${gap.key}`)}
            className="w-full accent-[var(--accent)]"
          />
        </label>
      </div>

      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm" aria-label={t('chart.legend')}>
        <li className="flex items-center gap-2">
          <svg width="26" height="8" aria-hidden>
            <line
              x1="1"
              x2="25"
              y1="4"
              y2="4"
              style={{ stroke: AB_COLOR, strokeWidth: 2, strokeDasharray: '4 3' }}
            />
          </svg>
          IgM
        </li>
        <li className="flex items-center gap-2">
          <svg width="26" height="8" aria-hidden>
            <line x1="1" x2="25" y1="4" y2="4" style={{ stroke: AB_COLOR, strokeWidth: 2.5 }} />
          </svg>
          IgG
        </li>
        <li className="flex items-center gap-2">
          <svg width="26" height="8" aria-hidden>
            <line x1="1" x2="25" y1="4" y2="4" style={{ stroke: GERM_COLOR, strokeWidth: 2 }} />
          </svg>
          {t('chart.germ')}
        </li>
        <li className="flex items-center gap-2">
          <svg width="26" height="8" aria-hidden>
            <line
              x1="1"
              x2="25"
              y1="4"
              y2="4"
              style={{ stroke: 'var(--muted)', strokeWidth: 1, strokeDasharray: '2 3' }}
            />
          </svg>
          {t('chart.symptom')}
        </li>
      </ul>

      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full min-w-[36rem] touch-none"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={t('chart.aria')}
        >
          {/* Nhãn trục */}
          <text x={4} y={AB_TOP + 10} style={{ fontSize: 11, fill: 'var(--muted)' }}>
            {t('chart.antibody')}
          </text>
          <text x={4} y={P_TOP - 8} style={{ fontSize: 11, fill: 'var(--muted)' }}>
            {t('chart.germAxis')}
          </text>

          {([0, 1] as const).map((p) => {
            const pn = panels[p];
            const d = data[p]!;
            const x0 = panelX(p);
            const igm = pathOf(d.samples.map((s, i) => [dx(p, s), abY(d.ab[i]!.igm)]));
            const igg = pathOf(d.samples.map((s, i) => [dx(p, s), abY(d.ab[i]!.igg)]));
            const course = d.course;
            const germ = course
              ? pathOf(
                  course.pathogen.flatMap((v, i) =>
                    v === null ? [] : [[dx(p, i * COURSE_STEP), pY(v)] as [number, number]]
                  )
                )
              : null;
            return (
              <g key={p}>
                <text
                  x={x0}
                  y={AB_TOP - 2}
                  style={{ fontSize: 12, fontWeight: 600, fill: 'var(--fg)' }}
                >
                  {t('chart.panel', { n: p + 1 })}
                  <tspan style={{ fontWeight: 400, fill: 'var(--muted)' }}>
                    {' · '}
                    {pn.kind === null ? t('first.none') : t(`kind.${pn.kind}`)}
                  </tspan>
                </text>
                {/* Lưới mờ */}
                {[0, 4, 8, 12].map((v) => (
                  <line
                    key={v}
                    x1={x0}
                    x2={x0 + PANEL_W}
                    y1={abY(v)}
                    y2={abY(v)}
                    style={{ stroke: 'var(--border)', strokeWidth: v ? 0.6 : 1 }}
                  />
                ))}
                <line
                  x1={x0}
                  x2={x0 + PANEL_W}
                  y1={P_TOP + P_H}
                  y2={P_TOP + P_H}
                  style={{ stroke: 'var(--border)' }}
                />
                <line
                  x1={x0}
                  x2={x0 + PANEL_W}
                  y1={pY(SYMPTOM_LOG10)}
                  y2={pY(SYMPTOM_LOG10)}
                  style={{ stroke: 'var(--muted)', strokeDasharray: '2 3' }}
                />
                {pn.kind === null ? (
                  <text
                    x={x0 + PANEL_W / 2}
                    y={AB_TOP + AB_H / 2}
                    textAnchor="middle"
                    style={{ fontSize: 13, fill: 'var(--muted)' }}
                  >
                    {t('chart.empty')}
                  </text>
                ) : (
                  <>
                    <path
                      d={igm}
                      style={{
                        fill: 'none',
                        stroke: AB_COLOR,
                        strokeWidth: 2,
                        strokeDasharray: '5 4',
                      }}
                    />
                    <path d={igg} style={{ fill: 'none', stroke: AB_COLOR, strokeWidth: 2.5 }} />
                  </>
                )}
                {germ && (
                  <path d={germ} style={{ fill: 'none', stroke: GERM_COLOR, strokeWidth: 2 }} />
                )}
                {pn.kind === 'vaccine' && (
                  <text
                    x={x0 + 8}
                    y={P_TOP + P_H / 2}
                    style={{ fontSize: 12, fill: 'var(--muted)' }}
                  >
                    {t('chart.noReplication')}
                  </text>
                )}
                {/* Trục ngày */}
                {[0, 15, 30, 45].map((s) => (
                  <text
                    key={s}
                    x={dx(p, s)}
                    y={P_TOP + P_H + 16}
                    textAnchor={s === 0 ? 'start' : s === WINDOW ? 'end' : 'middle'}
                    className="tabular"
                    style={{ fontSize: 11, fill: 'var(--muted)' }}
                  >
                    {t('chart.day', { d: s })}
                  </text>
                ))}
                {hover?.p === p && (
                  <line
                    x1={dx(p, hover.s)}
                    x2={dx(p, hover.s)}
                    y1={AB_TOP}
                    y2={P_TOP + P_H}
                    style={{ stroke: 'var(--muted)', strokeDasharray: '3 3' }}
                  />
                )}
              </g>
            );
          })}

          {/* Khoảng cách giữa hai lần */}
          <g>
            <text
              x={panelX(0) + PANEL_W + GAP_W / 2}
              y={AB_TOP + AB_H / 2}
              textAnchor="middle"
              style={{ fontSize: 22, fill: 'var(--muted)' }}
            >
              ⋯
            </text>
            <text
              x={panelX(0) + PANEL_W + GAP_W / 2}
              y={AB_TOP + AB_H / 2 + 20}
              textAnchor="middle"
              style={{ fontSize: 11, fill: 'var(--muted)' }}
            >
              {t(`gap.${gap.key}`)}
            </text>
          </g>
        </svg>
      </div>

      <p className="tabular min-h-5 font-mono text-xs text-muted" aria-live="polite">
        {hoverText}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {([0, 1] as const).map((p) => (
          <div
            key={p}
            className={cn(
              'rounded-2xl border p-3',
              data[p]!.course && data[p]!.course!.sickDays > 0
                ? 'border-[var(--bio-germ)]'
                : 'border-border'
            )}
          >
            <p className="hud-label text-muted">{t('chart.panel', { n: p + 1 })}</p>
            <p>{summary(p)}</p>
          </div>
        ))}
      </div>
      {first !== 'none' && (
        <p className="text-sm">
          {t('atSecond', {
            gap: t(`gap.${gap.key}`),
            igg: fmt(abAtSecond.igg),
          })}
        </p>
      )}

      <details className="text-sm">
        <summary className="cursor-pointer text-muted hover:text-fg">{t('table.show')}</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[30rem] text-left">
            <thead>
              <tr className="text-muted">
                <th className="p-1.5 font-normal">{t('table.day')}</th>
                {([0, 1] as const).flatMap((p) =>
                  ['IgM', 'IgG', t('chart.germ')].map((h) => (
                    <th key={`${p}${h}`} className="p-1.5 font-normal">
                      {t('chart.panel', { n: p + 1 })} · {h}
                    </th>
                  ))
                )}
              </tr>
            </thead>
            <tbody className="tabular font-mono">
              {TABLE_DAYS.map((d) => (
                <tr key={d} className="border-t border-border">
                  <td className="p-1.5">{d}</td>
                  {([0, 1] as const).flatMap((p) => {
                    const a = data[p]!.ab[d * 2]!;
                    const g = pathogenAt(p, d);
                    const none = panels[p].kind === null;
                    return [
                      <td key={`${p}m`} className="p-1.5">
                        {none ? '–' : fmt(a.igm)}
                      </td>,
                      <td key={`${p}g`} className="p-1.5">
                        {none ? '–' : fmt(a.igg)}
                      </td>,
                      <td key={`${p}p`} className="p-1.5">
                        {g === null ? '–' : fmt(g)}
                      </td>,
                    ];
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="text-xs text-muted">{t('chart.note')}</p>
    </section>
  );
}
