'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import {
  ANTIGENS,
  branchColor,
  cloneSize,
  complementOf,
  fits,
  GERM_COLOR,
  MEMORY_FRACTION,
  naiveRepertoire,
  SHAPE_LEVELS,
  shapeProfile,
} from '@/lib/bio';
import { formatNumber } from '@/lib/format';

const B_COLOR = branchColor('adaptive');
const MAX_DEPTH = SHAPE_LEVELS - 1;

const RECEPTOR_W = 0.42;
const STEP_U = 0.16;

/** Các điểm của mép bậc thang từ trái sang phải: bậc i nằm ở độ cao y + v[i]·u */
function stepPoints(v: number[], left: number, y: number, w: number, u: number) {
  return v.flatMap((d, i) => [
    [left + i * w, y + d * u],
    [left + (i + 1) * w, y + d * u],
  ]);
}
const poly = (pts: number[][]) =>
  pts.map(([x, y]) => `${x!.toFixed(1)} ${y!.toFixed(1)}`).join(' L');

/**
 * Tế bào B; thụ thể ở đỉnh là một khối có mép trên lõm xuống theo bậc (`shapeProfile`). Trả về cả
 * độ cao mép trên của thụ thể để đặt kháng nguyên lên.
 */
function BCell({
  shape,
  x,
  y,
  r,
  hot,
  dim,
}: {
  shape: number;
  x: number;
  y: number;
  r: number;
  hot?: boolean;
  dim?: boolean;
}) {
  const w = r * RECEPTOR_W;
  const u = r * STEP_U;
  const left = x - 1.5 * w;
  const top = receptorTop(y, r);
  const edge = stepPoints(shapeProfile(shape), left, top, w, u);
  const d = `M${poly(edge)} L${left + 3 * w} ${y - r + 3} L${left} ${y - r + 3} Z`;
  return (
    <g className="bio-mv" style={{ opacity: dim ? 0.28 : 1 }}>
      <circle
        cx={x}
        cy={y}
        r={r}
        style={{
          fill: `color-mix(in oklch, ${B_COLOR} ${hot ? 40 : 16}%, transparent)`,
          stroke: hot ? 'var(--accent)' : B_COLOR,
          strokeWidth: hot ? 2.5 : 1.5,
        }}
      />
      <circle
        cx={x}
        cy={y}
        r={r * 0.5}
        style={{ fill: `color-mix(in oklch, ${B_COLOR} 55%, transparent)` }}
      />
      <path d={d} style={{ fill: B_COLOR }} />
    </g>
  );
}
const receptorTop = (y: number, r: number) => y - r - r * STEP_U * MAX_DEPTH - 2;

/**
 * Kháng nguyên: khối mầm bệnh có mép dưới nhô xuống theo bậc. Bậc nhô đúng bằng độ lõm của thụ thể
 * khớp, nên đặt lên thụ thể khớp thì kín khít. `y` là độ cao mép dưới khi chưa nhô.
 */
function Antigen({
  epitope,
  x,
  y,
  w,
  u,
}: {
  epitope: number;
  x: number;
  y: number;
  w: number;
  u: number;
}) {
  const left = x - 1.5 * w;
  const bump = shapeProfile(complementOf(epitope));
  const edge = stepPoints(bump, left, y, w, u).reverse();
  const h = 2.2 * w;
  const d = `M${left} ${y - h} Q${x} ${y - h - 1.6 * w} ${left + 3 * w} ${y - h} L${poly(edge)} Z`;
  return (
    <path
      d={d}
      style={{
        fill: `color-mix(in oklch, ${GERM_COLOR} 70%, transparent)`,
        stroke: GERM_COLOR,
        strokeWidth: 1.5,
      }}
    />
  );
}

/** So sánh lớn: kháng nguyên đặt lên một thụ thể khớp và một thụ thể không khớp */
function FitCompare({ epitope, good, bad }: { epitope: number; good: number; bad: number }) {
  const t = useTranslations('biology.antibody.clonal');
  const r = 40;
  const cy = 150;
  const pair = (shape: number, cx: number, ok: boolean) => {
    const w = r * RECEPTOR_W;
    const u = r * STEP_U;
    const depth = shapeProfile(shape);
    const bump = shapeProfile(complementOf(epitope));
    // Hạ kháng nguyên xuống tới khi chạm: khe hở nhỏ nhất giữa hai mép bằng 0
    const gap = Math.min(...depth.map((d, i) => d - bump[i]!));
    const y = receptorTop(cy, r) + gap * u;
    return (
      <g>
        <BCell shape={shape} x={cx} y={cy} r={r} hot={ok} />
        <Antigen epitope={epitope} x={cx} y={y} w={w} u={u} />
        <text
          x={cx}
          y={cy + r + 22}
          textAnchor="middle"
          style={{ fontSize: 13, fill: 'var(--fg)', fontWeight: 600 }}
        >
          {ok ? t('fit') : t('noFit')}
        </text>
      </g>
    );
  };
  return (
    <svg
      viewBox="0 0 300 220"
      className="h-auto w-full max-w-xs"
      role="img"
      aria-label={t('compareAria')}
    >
      {pair(good, 80, true)}
      {pair(bad, 220, false)}
    </svg>
  );
}

/**
 * Chọn lọc dòng (Burnet, 1957): cơ thể có sẵn rất nhiều tế bào B, mỗi tế bào một dạng thụ thể. Kháng
 * nguyên chỉ "chọn" vài tế bào khớp; chúng nhân lên thành hàng nghìn tế bào cùng dòng.
 */
export function ClonalSelection() {
  const t = useTranslations('biology.antibody.clonal');
  const locale = useLocale();
  const repertoire = useMemo(() => naiveRepertoire(), []);
  const [antigen, setAntigen] = useState<string | null>(null);
  const [day, setDay] = useState(0);
  const a = ANTIGENS.find((x) => x.id === antigen) ?? null;
  const matches = a ? repertoire.flatMap((r, i) => (fits(r, a.epitope) ? [i] : [])) : [];
  const good = a ? complementOf(a.epitope) : 0;
  const bad = a ? (repertoire.find((r) => !fits(r, a.epitope)) ?? 0) : 0;

  const clone = cloneSize(day) * matches.length;
  const memory = day > 1 ? Math.round(clone * MEMORY_FRACTION) : 0;
  const plasma = day > 1 ? clone - memory : 0;
  const DOTS = 240;
  const dots = Math.min(clone, DOTS);
  const per = clone > DOTS ? Math.ceil(clone / DOTS) : 1;

  const COLS = 16;
  const CELL = 34;
  const n = (v: number) => formatNumber(v, locale);

  return (
    <section
      aria-label={t('title')}
      className="hud-frame space-y-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="space-y-2">
        <p className="hud-label text-muted">{t('step1')}</p>
        <div className="flex flex-wrap gap-2">
          {ANTIGENS.map((x, i) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={x.id === antigen}
              onClick={() => {
                setAntigen(x.id);
                setDay(0);
              }}
              className="flex items-center gap-2 rounded-2xl border border-border px-3 py-1.5 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
            >
              <svg viewBox="0 0 60 44" className="h-7 w-auto" aria-hidden>
                <Antigen epitope={x.epitope} x={30} y={34} w={9} u={3.5} />
              </svg>
              {t('antigen', { n: i + 1 })}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-2">
          <p className="hud-label text-muted">{t('step2')}</p>
          <svg
            viewBox={`0 0 ${COLS * CELL} ${Math.ceil(repertoire.length / COLS) * CELL + 6}`}
            className="h-auto w-full"
            role="img"
            aria-label={
              a
                ? t('gridAriaMatch', { n: matches.length, total: repertoire.length })
                : t('gridAria', { total: repertoire.length })
            }
          >
            {repertoire.map((shape, i) => (
              <BCell
                key={i}
                shape={shape}
                x={(i % COLS) * CELL + CELL / 2}
                y={Math.floor(i / COLS) * CELL + CELL / 2 + 6}
                r={10}
                hot={a !== null && matches.includes(i)}
                dim={a !== null && !matches.includes(i)}
              />
            ))}
          </svg>
          <p className="text-sm" aria-live="polite">
            {a ? t('found', { n: matches.length, total: repertoire.length }) : t('pickFirst')}
          </p>
        </div>
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-bg p-3">
          {a ? (
            <>
              <FitCompare epitope={a.epitope} good={good} bad={bad} />
              <p className="text-center text-sm text-muted">{t('fitNote')}</p>
            </>
          ) : (
            <p className="p-6 text-center text-sm text-muted">{t('compareEmpty')}</p>
          )}
        </div>
      </div>

      <div className="space-y-3" aria-disabled={!a}>
        <label className="block space-y-1.5">
          <span className="hud-label block text-muted">
            {t('step3')}: <span className="text-fg">{t('day', { d: day })}</span>
          </span>
          <input
            type="range"
            min={0}
            max={7}
            step={0.5}
            value={day}
            disabled={!a}
            onChange={(e) => setDay(Number(e.target.value))}
            className="w-full accent-[var(--accent)] disabled:opacity-40"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
          <svg
            viewBox="0 0 480 120"
            className="h-auto w-full rounded-2xl border border-border bg-bg"
            role="img"
            aria-label={t('cloneAria', { n: n(clone) })}
          >
            {Array.from({ length: a ? dots : 0 }, (_, i) => {
              const isMemory = i < Math.round(dots * (memory / Math.max(1, clone)));
              return (
                <circle
                  key={i}
                  cx={8 + (i % 40) * 11.7}
                  cy={10 + Math.floor(i / 40) * 17}
                  r={4.5}
                  style={{
                    fill:
                      day > 1 && !isMemory
                        ? `color-mix(in oklch, ${B_COLOR} 85%, transparent)`
                        : 'transparent',
                    stroke: B_COLOR,
                    strokeWidth: 1.5,
                    strokeDasharray: isMemory ? '2 2' : undefined,
                  }}
                />
              );
            })}
          </svg>
          <dl className="grid grid-cols-[1fr_auto] content-start gap-x-3 gap-y-1 text-sm">
            <dt className="text-muted">{t('cloneSize')}</dt>
            <dd className="tabular text-right font-mono">{a ? n(clone) : '–'}</dd>
            <dt className="flex items-center gap-1.5 text-muted">
              <span aria-hidden className="size-2.5 rounded-full" style={{ background: B_COLOR }} />
              {t('plasma')}
            </dt>
            <dd className="tabular text-right font-mono">{a ? n(plasma) : '–'}</dd>
            <dt className="flex items-center gap-1.5 text-muted">
              <span
                aria-hidden
                className="size-2.5 rounded-full border border-dashed"
                style={{ borderColor: B_COLOR }}
              />
              {t('memory')}
            </dt>
            <dd className="tabular text-right font-mono">{a ? n(memory) : '–'}</dd>
            {per > 1 && (
              <dd className="col-span-2 pt-1 text-xs text-muted">{t('perDot', { n: n(per) })}</dd>
            )}
          </dl>
        </div>
        <p className="text-sm" aria-live="polite">
          {!a ? '' : day <= 1 ? t('lag') : t('expanded', { n: n(clone), from: matches.length })}
        </p>
      </div>
      <p className="text-xs text-muted">{t('note')}</p>
    </section>
  );
}
