'use client';

import { RotateCcw } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useMemo, useState } from 'react';

import { cn, formatNumber } from '@/lib/format';
import {
  absorbance,
  absorbedFraction,
  leafColor,
  type PigmentId,
  type PigmentMix,
  PIGMENTS,
  PLANT_BY_SLUG,
  PLANT_COLORS,
  PLANTS,
  reflectance,
  type RegionId,
  wavelengthColor,
  WAVELENGTHS,
  WL_MAX,
  WL_MIN,
} from '@/lib/plants';
import { setUrlParams, useUrlParam } from '@/lib/url-state';

import { LeafArt } from './LeafArt';

/** Màu nhận diện của từng sắc tố trên đồ thị (luôn kèm tên ở thanh trượt và chú thích) */
export const PIGMENT_COLOR: Record<PigmentId, string> = {
  chlorophyllA: 'var(--pig-chla)',
  chlorophyllB: 'var(--pig-chlb)',
  carotenoid: 'var(--pig-car)',
  anthocyanin: 'var(--pig-anth)',
};
const MAX_AMOUNT = 2;
const W = 600;
const xOf = (nm: number) => ((nm - WL_MIN) / (WL_MAX - WL_MIN)) * W;
const RAINBOW = Array.from({ length: 16 }, (_, i) => WL_MIN + i * 20);

function linePath(f: (nm: number) => number, top: number, height: number, max: number) {
  return WAVELENGTHS.map(
    (nm, i) =>
      `${i ? 'L' : 'M'}${xOf(nm).toFixed(1)} ${(top + height - (Math.min(f(nm), max) / max) * height).toFixed(1)}`
  ).join('');
}

/** Hai đồ thị chung trục bước sóng: trên là ánh sáng lá hắt lại, dưới là hấp thụ của từng sắc tố */
function SpectrumCharts({
  mix,
  hover,
  setHover,
}: {
  mix: PigmentMix;
  hover: number | null;
  setHover: (nm: number | null) => void;
}) {
  const t = useTranslations('plants.leaf.chart');
  const R_TOP = 8;
  const R_H = 110;
  const STRIP = R_TOP + R_H + 8;
  const A_TOP = STRIP + 22;
  const A_H = 92;
  const H = A_TOP + A_H + 4;
  const R_MAX = 0.7;
  const reflect = linePath((nm) => reflectance(mix, nm), R_TOP, R_H, R_MAX);
  const area = `${reflect}L${W} ${R_TOP + R_H}L0 ${R_TOP + R_H}Z`;
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const nm = WL_MIN + ((e.clientX - box.left) / box.width) * (WL_MAX - WL_MIN);
    setHover(Math.round(Math.min(WL_MAX, Math.max(WL_MIN, nm)) / 5) * 5);
  };
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full touch-none"
      onPointerMove={onMove}
      onPointerLeave={() => setHover(null)}
      role="img"
      aria-label={t('aria')}
    >
      <defs>
        <linearGradient id="leaf-rainbow" x1="0" x2="1" y1="0" y2="0">
          {RAINBOW.map((nm) => (
            <stop
              key={nm}
              offset={(nm - WL_MIN) / (WL_MAX - WL_MIN)}
              stopColor={wavelengthColor(nm)}
            />
          ))}
        </linearGradient>
      </defs>
      {/* Ánh sáng hắt lại: tô bằng đúng màu của từng bước sóng */}
      <text x={4} y={R_TOP + 10} style={{ fontSize: 11, fill: 'var(--muted)' }}>
        {t('reflect')}
      </text>
      <path d={area} fill="url(#leaf-rainbow)" style={{ opacity: 0.85 }} />
      <path d={reflect} style={{ fill: 'none', stroke: 'var(--fg)', strokeWidth: 1.5 }} />
      <line x1={0} x2={W} y1={R_TOP + R_H} y2={R_TOP + R_H} style={{ stroke: 'var(--border)' }} />

      {/* Dải cầu vồng + nhãn bước sóng */}
      <rect x={0} y={STRIP} width={W} height={8} rx={2} fill="url(#leaf-rainbow)" />
      {[400, 450, 500, 550, 600, 650, 700].map((nm) => (
        <text
          key={nm}
          x={Math.min(W - 12, Math.max(12, xOf(nm)))}
          y={STRIP + 20}
          textAnchor="middle"
          className="tabular"
          style={{ fontSize: 11, fill: 'var(--muted)' }}
        >
          {nm}
        </text>
      ))}

      {/* Hấp thụ của từng sắc tố (nhân với lượng sắc tố) */}
      <text x={4} y={A_TOP + 10} style={{ fontSize: 11, fill: 'var(--muted)' }}>
        {t('absorb')}
      </text>
      {PIGMENTS.map((p) =>
        mix[p] > 0.005 ? (
          <path
            key={p}
            d={linePath((nm) => mix[p] * absorbance(p, nm), A_TOP, A_H, MAX_AMOUNT * 1.05)}
            style={{
              fill: 'none',
              stroke: PIGMENT_COLOR[p],
              strokeWidth: 2,
              strokeLinejoin: 'round',
            }}
          />
        ) : null
      )}
      <line x1={0} x2={W} y1={A_TOP + A_H} y2={A_TOP + A_H} style={{ stroke: 'var(--border)' }} />

      {hover !== null && (
        <line
          x1={xOf(hover)}
          x2={xOf(hover)}
          y1={R_TOP}
          y2={H}
          style={{ stroke: 'var(--muted)', strokeDasharray: '3 3' }}
        />
      )}
    </svg>
  );
}

/**
 * "Máy quang phổ lá": chọn một cây và một vùng trên lá, chỉnh lượng từng sắc tố, xem phổ ánh sáng lá
 * hắt lại và màu tính ra. Cây đang chọn nằm trên URL (?plant=) để chia sẻ được.
 * `photos`: ảnh thật theo slug, dựng sẵn ở server.
 */
export function LeafLab({ photos }: { photos: Readonly<Record<string, ReactNode>> }) {
  const t = useTranslations('plants');
  const locale = useLocale() as 'vi' | 'en';
  const [plantParam, setPlantParam] = useUrlParam('plant');
  const plant = PLANT_BY_SLUG.get(plantParam ?? '') ?? PLANTS[0]!;
  const [regionSel, setRegionSel] = useState<{ slug: string; region: RegionId }>({
    slug: plant.slug,
    region: 'main',
  });
  const region =
    regionSel.slug === plant.slug && plant.regions.some((r) => r.id === regionSel.region)
      ? regionSel.region
      : 'main';
  const preset = plant.regions.find((r) => r.id === region)!;
  const key = `${plant.slug}:${region}`;
  const [edit, setEdit] = useState<{ key: string; mix: PigmentMix } | null>(null);
  const mix = edit?.key === key ? edit.mix : preset.mix;
  const [hover, setHover] = useState<number | null>(null);

  // Mở trang bằng điều hướng phía client (link "Vì sao lá màu này?"): đọc lại ?plant= sau khi gắn
  useEffect(() => {
    window.dispatchEvent(new Event('urlstatechange'));
  }, []);

  const colors = useMemo(
    () => ({ ...PLANT_COLORS.get(plant.slug)!, [region]: leafColor(mix) }),
    [plant.slug, region, mix]
  );
  const color = colors[region]!;
  const absorbed = absorbedFraction(mix);
  const setAmount = (p: PigmentId | 'structural', v: number) =>
    setEdit({ key, mix: { ...mix, [p]: v } });
  const pct = (v: number) => `${formatNumber(Math.round(v * 100), locale)}%`;

  return (
    <section
      id="leaf-lab"
      aria-label={t('leaf.labTitle')}
      className="hud-frame scroll-mt-24 space-y-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="space-y-2">
        <p className="hud-label text-muted">{t('leaf.pick')}</p>
        <ul className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {PLANTS.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                onClick={() => {
                  setPlantParam(p.slug === PLANTS[0]!.slug ? null : p.slug);
                  setRegionSel({ slug: p.slug, region: 'main' });
                }}
                aria-pressed={p.slug === plant.slug}
                className="flex w-20 flex-col items-center gap-1 rounded-2xl border border-transparent p-1.5 text-center text-xs leading-tight outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-surface-2"
              >
                <LeafArt
                  id={`pick-${p.slug}`}
                  shape={p.shape}
                  pattern={p.pattern}
                  colors={PLANT_COLORS.get(p.slug)!}
                  className="h-11 w-auto"
                />
                {p.name[locale]}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="space-y-4">
          <div className="relative flex items-end justify-center gap-4 rounded-2xl border border-border bg-bg p-4">
            <LeafArt
              id={`lab-${plant.slug}`}
              shape={plant.shape}
              pattern={plant.pattern}
              colors={colors}
              highlight={region === 'underside' ? undefined : region}
              className="h-64 w-auto sm:h-72"
            />
            {colors.underside && (
              <figure className="flex flex-col items-center gap-1">
                <LeafArt
                  id={`lab-under-${plant.slug}`}
                  shape={plant.shape}
                  pattern="plain"
                  colors={{ main: colors.underside }}
                  highlight={region === 'underside' ? 'main' : undefined}
                  className="h-24 w-auto -scale-x-100"
                />
                <figcaption className="text-xs text-muted">{t('leaf.underside')}</figcaption>
              </figure>
            )}
          </div>
          {photos[plant.slug]}
          <div className="space-y-1">
            <h3 className="font-display text-xl font-semibold">
              {plant.name[locale]}{' '}
              <span className="text-base font-normal text-muted italic">{plant.scientific}</span>
            </h3>
            <ul className="flex flex-wrap gap-1.5">
              {plant.mechanisms.map((m) => (
                <li key={m} className="rounded-full border border-border px-2.5 py-0.5 text-xs">
                  {t(`leaf.mech.${m}.title`)}
                </li>
              ))}
            </ul>
            <p className="pt-1 text-pretty">{plant.why[locale]}</p>
          </div>
        </div>

        <div className="space-y-4">
          {plant.regions.length > 1 && (
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label={t('leaf.region')}
            >
              <span className="hud-label mr-1 text-muted">{t('leaf.region')}</span>
              {plant.regions.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={r.id === region}
                  onClick={() => setRegionSel({ slug: plant.slug, region: r.id })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
                >
                  <span
                    aria-hidden
                    className="size-3 rounded-full border border-border"
                    style={{ background: colors[r.id] }}
                  />
                  {r.label[locale]}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-4">
            <span
              aria-hidden
              className="size-16 shrink-0 rounded-2xl border border-border shadow-card"
              style={{ background: color }}
            />
            <div className="space-y-0.5">
              <p className="hud-label text-muted">{t('leaf.colorLabel')}</p>
              <p className="tabular font-mono text-sm">{color}</p>
              <p className="text-sm">{t('leaf.absorbed', { pct: pct(absorbed) })}</p>
            </div>
          </div>

          <SpectrumCharts mix={mix} hover={hover} setHover={setHover} />
          <p className="tabular min-h-5 font-mono text-xs text-muted" aria-live="polite">
            {hover !== null
              ? t('leaf.chart.readout', {
                  nm: hover,
                  pct: pct(reflectance(mix, hover)),
                })
              : t('leaf.chart.hint')}
          </p>

          <div className="space-y-2.5">
            {PIGMENTS.map((p) => (
              <label
                key={p}
                className="grid grid-cols-[1rem_8.5rem_1fr_3rem] items-center gap-2 text-sm"
              >
                <span
                  aria-hidden
                  className="h-0.5 w-4 rounded"
                  style={{ background: PIGMENT_COLOR[p], height: 3 }}
                />
                <span>{t(`leaf.pigment.${p}`)}</span>
                <input
                  type="range"
                  min={0}
                  max={MAX_AMOUNT}
                  step={0.01}
                  value={mix[p]}
                  onChange={(e) => setAmount(p, Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
                <span className="tabular text-right font-mono text-xs text-muted">
                  {formatNumber(mix[p], locale, 2)}
                </span>
              </label>
            ))}
            <label className="grid grid-cols-[1rem_8.5rem_1fr_3rem] items-center gap-2 text-sm">
              <span
                aria-hidden
                className="h-[3px] w-4 rounded border-t-2 border-dashed border-[var(--pig-struct)]"
              />
              <span>{t('leaf.pigment.structural')}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={mix.structural ?? 0}
                onChange={(e) => setAmount('structural', Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
              <span className="tabular text-right font-mono text-xs text-muted">
                {formatNumber(mix.structural ?? 0, locale, 2)}
              </span>
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="text-xs text-muted">{t('leaf.pigmentsHint')}</p>
              <button
                type="button"
                onClick={() => setEdit(null)}
                disabled={edit?.key !== key}
                className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
              >
                <RotateCcw className="size-3.5" aria-hidden /> {t('leaf.reset')}
              </button>
            </div>
          </div>
        </div>
      </div>
      <p className={cn('text-xs text-muted')}>{t('leaf.chart.note')}</p>
    </section>
  );
}

/** Nút chọn cây cho máy quang phổ lá ở chỗ khác trên cùng trang, rồi cuộn tới máy */
export function PickPlant({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => {
        setUrlParams({ plant: slug === PLANTS[0]!.slug ? null : slug });
        document.getElementById('leaf-lab')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }}
      className="inline-flex items-center gap-1.5 rounded-full border border-border py-0.5 pr-3 pl-1 text-sm outline-none hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </button>
  );
}
