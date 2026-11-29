'use client';

import { Pause, Play, RotateCcw, Shuffle, SkipForward } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';

import {
  branchColor,
  DISEASE_PRESETS,
  GERM_COLOR,
  HERD_POPULATION,
  herdCounts,
  type HerdState,
  herdThreshold,
  outbreakCurve,
  simulateHerd,
} from '@/lib/bio';
import { cn, formatNumber } from '@/lib/format';
import { useUrlParam } from '@/lib/url-state';

const COLS = 20;
const STEP_MS = 140;
const LEVELS = Array.from({ length: 21 }, (_, i) => i / 20);
const DEFAULT_R0 = 2.9;
const DEFAULT_COVERAGE = 40;

const VAX = branchColor('adaptive');
const STATE_STYLE: Record<HerdState, React.CSSProperties> = {
  S: { fill: 'transparent', stroke: 'var(--muted)', strokeWidth: 1.5 },
  V: { fill: VAX, stroke: VAX, strokeWidth: 1.5 },
  I: { fill: GERM_COLOR, stroke: 'var(--fg)', strokeWidth: 1.5 },
  R: {
    fill: 'color-mix(in oklch, var(--muted) 45%, transparent)',
    stroke: 'var(--muted)',
    strokeWidth: 1,
  },
};
const STATES: readonly HerdState[] = ['S', 'V', 'I', 'R'];

function Person({ state, x, y }: { state: HerdState; x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={7} style={STATE_STYLE[state]} />
      {/* Dấu phụ để không chỉ dựa vào màu: chấm trắng = đã tiêm, dấu × = đã khỏi */}
      {state === 'V' && <circle cx={x} cy={y} r={2.2} style={{ fill: 'var(--bg)' }} />}
      {state === 'R' && (
        <path
          d={`M${x - 3} ${y - 3} L${x + 3} ${y + 3} M${x + 3} ${y - 3} L${x - 3} ${y + 3}`}
          style={{ stroke: 'var(--muted)', strokeWidth: 1.2 }}
        />
      )}
    </g>
  );
}

function Swatch({ state }: { state: HerdState }) {
  return (
    <svg viewBox="-9 -9 18 18" className="size-4" aria-hidden>
      <Person state={state} x={0} y={0} />
    </svg>
  );
}

const clampNum = (v: string | null, lo: number, hi: number, dflt: number) => {
  const n = v === null ? NaN : Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt;
};

/** Đồ thị theo ngày: số người đang mắc và tổng số người đã từng mắc (cùng đơn vị: người) */
function Timeline({ frames, day, label }: { frames: HerdState[][]; day: number; label: string }) {
  const W = 600;
  const H = 130;
  const T = 10;
  const B = 22;
  const days = Math.max(1, frames.length - 1);
  const series = useMemo(() => {
    let total = 0;
    const seen = new Set<number>();
    return frames.map((f) => {
      f.forEach((s, i) => {
        if (s === 'I' && !seen.has(i)) {
          seen.add(i);
          total++;
        }
      });
      return { now: herdCounts(f).I, total };
    });
  }, [frames]);
  const max = Math.max(10, ...series.map((s) => s.total));
  const x = (d: number) => (d / days) * W;
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const line = (k: 'now' | 'total') =>
    series.map((s, d) => `${d ? 'L' : 'M'}${x(d).toFixed(1)} ${y(s[k]).toFixed(1)}`).join('');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={label}>
      <line x1={0} x2={W} y1={y(0)} y2={y(0)} style={{ stroke: 'var(--border)' }} />
      <path
        d={line('total')}
        style={{ fill: 'none', stroke: GERM_COLOR, strokeWidth: 2, strokeDasharray: '5 4' }}
      />
      <path d={line('now')} style={{ fill: 'none', stroke: GERM_COLOR, strokeWidth: 2.5 }} />
      <line
        x1={x(day)}
        x2={x(day)}
        y1={T}
        y2={y(0)}
        style={{ stroke: 'var(--muted)', strokeDasharray: '3 3' }}
      />
      <text x={2} y={H - 6} style={{ fontSize: 11, fill: 'var(--muted)' }}>
        0
      </text>
      <text x={W - 2} y={H - 6} textAnchor="end" style={{ fontSize: 11, fill: 'var(--muted)' }}>
        {days}
      </text>
    </svg>
  );
}

/** Đồ thị trung bình nhiều lần chạy: tiêm x% thì bao nhiêu người chưa tiêm bị lây */
function OutbreakCurve({
  r0,
  coverage,
  onPick,
}: {
  r0: number;
  coverage: number;
  onPick: (pct: number) => void;
}) {
  const t = useTranslations('biology.herd.curve');
  const locale = useLocale();
  const curve = useMemo(() => outbreakCurve(r0, LEVELS), [r0]);
  const [hover, setHover] = useState<number | null>(null);
  const W = 600;
  const H = 200;
  const L = 36;
  const R = 10;
  const T = 12;
  const B = 28;
  const x = (c: number) => L + c * (W - L - R);
  const y = (s: number) => T + (1 - s) * (H - T - B);
  const path = curve
    .map((p, i) => `${i ? 'L' : 'M'}${x(p.coverage).toFixed(1)} ${y(p.share).toFixed(1)}`)
    .join('');
  const th = herdThreshold(r0);
  const at = (c: number) =>
    curve.reduce((a, b) => (Math.abs(b.coverage - c) < Math.abs(a.coverage - c) ? b : a));
  const cur = at(coverage / 100);
  const pct = (v: number) => `${formatNumber(Math.round(v * 100), locale)}%`;
  const shown = hover === null ? cur : curve[hover]!;
  const toIndex = (e: React.MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const c = (((e.clientX - box.left) / box.width) * W - L) / (W - L - R);
    return Math.round(Math.min(1, Math.max(0, c)) * 20);
  };
  return (
    <figure className="space-y-2">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full cursor-crosshair touch-none"
        role="img"
        aria-label={t('aria')}
        onPointerMove={(e) => setHover(toIndex(e))}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => onPick(toIndex(e) * 5)}
      >
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line
              x1={L}
              x2={W - R}
              y1={y(v)}
              y2={y(v)}
              style={{ stroke: 'var(--border)', strokeWidth: v ? 0.6 : 1 }}
            />
            <text
              x={L - 6}
              y={y(v) + 4}
              textAnchor="end"
              style={{ fontSize: 11, fill: 'var(--muted)' }}
            >
              {pct(v)}
            </text>
          </g>
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map((c) => (
          <text
            key={c}
            x={x(c)}
            y={H - 8}
            textAnchor="middle"
            style={{ fontSize: 11, fill: 'var(--muted)' }}
          >
            {pct(c)}
          </text>
        ))}
        {th > 0 && (
          <g>
            <line
              x1={x(th)}
              x2={x(th)}
              y1={T}
              y2={y(0)}
              style={{ stroke: VAX, strokeDasharray: '4 3', strokeWidth: 1.5 }}
            />
            <text
              x={x(th) + (th > 0.8 ? -4 : 4)}
              y={T + 10}
              textAnchor={th > 0.8 ? 'end' : 'start'}
              style={{ fontSize: 11, fill: 'var(--fg)' }}
            >
              {t('threshold', { pct: pct(th) })}
            </text>
          </g>
        )}
        <path
          d={path}
          style={{ fill: 'none', stroke: GERM_COLOR, strokeWidth: 2.5, strokeLinejoin: 'round' }}
        />
        <circle
          cx={x(cur.coverage)}
          cy={y(cur.share)}
          r={5}
          style={{ fill: GERM_COLOR, stroke: 'var(--bg)', strokeWidth: 2 }}
        />
        {hover !== null && (
          <line
            x1={x(curve[hover]!.coverage)}
            x2={x(curve[hover]!.coverage)}
            y1={T}
            y2={y(0)}
            style={{ stroke: 'var(--muted)', strokeDasharray: '3 3' }}
          />
        )}
      </svg>
      <figcaption className="tabular font-mono text-xs text-muted" aria-live="polite">
        {t('readout', { coverage: pct(shown.coverage), share: pct(shown.share) })}
      </figcaption>
    </figure>
  );
}

/**
 * Miễn dịch cộng đồng: 400 người, chọn bệnh (R0) và tỉ lệ đã tiêm, rồi xem dịch lan theo ngày.
 * Kết quả xác định theo hạt giống nên cùng tham số luôn cho cùng diễn biến; tham số nằm trên URL.
 */
export function HerdSim() {
  const t = useTranslations('biology.herd');
  const locale = useLocale() as 'vi' | 'en';
  const [r0Param, setR0Param] = useUrlParam('r0');
  const [vParam, setVParam] = useUrlParam('v');
  const [seedParam, setSeedParam] = useUrlParam('seed');
  const r0 = clampNum(r0Param, 0.5, 18, DEFAULT_R0);
  const coverage = clampNum(vParam, 0, 100, DEFAULT_COVERAGE);
  const seed = Math.round(clampNum(seedParam, 1, 9999, 1));
  const run = useMemo(
    () => simulateHerd({ r0, coverage: coverage / 100, seed }),
    [r0, coverage, seed]
  );
  const [view, setView] = useState({ key: '', day: 0, playing: false });
  const key = `${r0}:${coverage}:${seed}`;
  const day = view.key === key ? view.day : 0;
  const playing = view.key === key && view.playing;
  const setDay = (d: number, p = false) => setView({ key, day: d, playing: p });

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setView((v) => {
        const next = v.day + 1;
        return next >= run.days ? { ...v, day: run.days, playing: false } : { ...v, day: next };
      });
    }, STEP_MS);
    return () => clearInterval(id);
  }, [playing, run.days]);

  const frame = run.frames[day]!;
  const counts = herdCounts(frame);
  const th = herdThreshold(r0);
  const preset = DISEASE_PRESETS.find((p) => p.r0 === r0);
  const n = (v: number) => formatNumber(v, locale);
  const unvax = HERD_POPULATION - run.vaccinated;
  const done = day >= run.days;
  const btn =
    'inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm outline-none hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40';

  return (
    <section
      aria-label={t('labTitle')}
      className="hud-frame space-y-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="space-y-2">
        <p className="hud-label text-muted">{t('disease')}</p>
        <div className="flex flex-wrap gap-1.5">
          {DISEASE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.r0 === r0}
              onClick={() => setR0Param(String(p.r0))}
              className="rounded-full border border-border px-3 py-1.5 text-left text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
            >
              {p.name[locale]}{' '}
              <span className="tabular font-mono text-xs text-muted">R0 ≈ {n(p.r0)}</span>
            </button>
          ))}
        </div>
        {preset && (
          <p className="text-xs text-muted">
            {t('presetNote', {
              range: `${n(preset.range[0])}–${n(preset.range[1])}`,
              note: preset.note[locale],
            })}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5">
          <span className="hud-label block text-muted">
            R0: <span className="tabular text-fg">{n(r0)}</span>
          </span>
          <input
            type="range"
            min={0.5}
            max={18}
            step={0.1}
            value={r0}
            onChange={(e) => setR0Param(e.target.value)}
            className="w-full accent-[var(--accent)]"
          />
          <span className="block text-xs text-muted">{t('r0Hint', { r0: n(r0) })}</span>
        </label>
        <label className="space-y-1.5">
          <span className="hud-label block text-muted">
            {t('coverage')}: <span className="tabular text-fg">{n(coverage)}%</span>
          </span>
          <span className="relative block">
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={coverage}
              onChange={(e) => setVParam(e.target.value)}
              aria-describedby="herd-threshold"
              className="w-full accent-[var(--accent)]"
            />
            {th > 0 && (
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-1 h-2 w-0.5 -translate-x-1/2 rounded"
                style={{ left: `${th * 100}%`, background: VAX }}
              />
            )}
          </span>
          <span id="herd-threshold" className="block text-xs text-muted">
            {th > 0
              ? t(coverage / 100 >= th ? 'aboveThreshold' : 'belowThreshold', {
                  pct: n(Math.round(th * 1000) / 10),
                })
              : t('noThreshold')}
          </span>
        </label>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <svg
            viewBox={`0 0 ${COLS * 20} ${(HERD_POPULATION / COLS) * 20}`}
            className="mx-auto h-auto w-full max-w-md"
            role="img"
            aria-label={t('gridAria', { day, s: counts.S, v: counts.V, i: counts.I, r: counts.R })}
          >
            {frame.map((s, i) => (
              <Person
                key={i}
                state={s}
                x={(i % COLS) * 20 + 10}
                y={Math.floor(i / COLS) * 20 + 10}
              />
            ))}
          </svg>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={cn(btn, 'border-accent text-accent')}
              onClick={() => setDay(done ? 0 : day, !playing)}
            >
              {playing ? (
                <Pause className="size-4" aria-hidden />
              ) : (
                <Play className="size-4" aria-hidden />
              )}
              {playing ? t('pause') : done ? t('replay') : t('play')}
            </button>
            <button type="button" className={btn} onClick={() => setDay(run.days)} disabled={done}>
              <SkipForward className="size-4" aria-hidden /> {t('skip')}
            </button>
            <button type="button" className={btn} onClick={() => setDay(0)} disabled={day === 0}>
              <RotateCcw className="size-4" aria-hidden /> {t('reset')}
            </button>
            <button type="button" className={btn} onClick={() => setSeedParam(String(seed + 1))}>
              <Shuffle className="size-4" aria-hidden /> {t('reseed')}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <ul className="grid grid-cols-2 gap-2 text-sm" aria-live="polite">
            {STATES.map((s) => (
              <li
                key={s}
                className="flex items-center gap-2 rounded-xl border border-border px-3 py-2"
              >
                <Swatch state={s} />
                <span className="flex-1">{t(`state.${s}`)}</span>
                <span className="tabular font-mono">{n(counts[s])}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-1">
            <p className="hud-label text-muted">{t('dayLabel', { day, days: run.days })}</p>
            <Timeline frames={run.frames} day={day} label={t('timelineAria')} />
            <ul className="flex flex-wrap gap-x-4 text-xs text-muted">
              <li className="flex items-center gap-1.5">
                <span aria-hidden className="h-0.5 w-5" style={{ background: GERM_COLOR }} />
                {t('now')}
              </li>
              <li className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="w-5 border-t-2 border-dashed"
                  style={{ borderColor: GERM_COLOR }}
                />
                {t('total')}
              </li>
            </ul>
          </div>
          <p
            className={cn(
              'rounded-2xl border p-3 text-sm',
              done ? 'border-accent/50' : 'border-border'
            )}
            aria-live="polite"
          >
            {done
              ? t('summary', {
                  days: run.days,
                  infected: n(run.infected),
                  unvax: n(unvax),
                  spared: n(run.spared),
                })
              : t('running')}
          </p>
        </div>
      </div>

      <div className="space-y-2 border-t border-border pt-5">
        <h3 className="font-display text-lg font-semibold">{t('curve.title')}</h3>
        <p className="text-sm text-muted">{t('curve.intro')}</p>
        <OutbreakCurve r0={r0} coverage={coverage} onPick={(pct) => setVParam(String(pct))} />
      </div>
      <p className="text-xs text-muted">{t('note')}</p>
    </section>
  );
}
