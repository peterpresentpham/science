'use client';

import { useLocale, useTranslations } from 'next-intl';

import {
  CONSTELLATION_LINES,
  constellationAt,
  equinoxAt,
  formatAstroYear,
  northPoleAt,
  obliquity,
  separation,
  starRadius,
  STARS,
} from '@/lib/astro';
import { formatNumber } from '@/lib/format';
import { useUrlParam } from '@/lib/url-state';
import { useToday } from '@/lib/use-today';

import { EclipticStrip } from './EclipticStrip';

const MIN = -3000;
const MAX = 15000;
const PRESETS = [
  { id: 'pyramids', year: -2560 },
  { id: 'babylon', year: -500 },
  { id: 'hipparchus', year: -129 },
  { id: 'today', year: 0 },
  { id: 'aquarius', year: 2600 },
  { id: 'vega', year: 14000 },
] as const;

/** Bản đồ quanh cực Bắc hoàng đạo (chiếu phương vị, bán kính 34°), nhìn lên trời */
const PC = 160;
const PR = 150 / 34;
const polar = (lon: number, lat: number) => {
  const r = (90 - lat) * PR;
  const a = (lon * Math.PI) / 180;
  return [PC + r * Math.cos(a), PC - r * Math.sin(a)] as const;
};
const POLE_STARS = STARS.filter((s) => separation(0, 90, s.lon, s.lat) <= 34);
const CANDIDATES = STARS.filter((s) => s.mag < 4 && s.name);
const POLE_CONS = ['UMi', 'Dra', 'Cep', 'Lyr', 'Cyg', 'Her', 'UMa', 'Cas'];

function PoleMap({ year, label }: { year: number; label: string }) {
  const t = useTranslations('astronomy');
  const locale = useLocale();
  const ticks = [-3000, 0, 2000, 4000, 8000, 12000];
  const p = northPoleAt(year);
  const [px, py] = polar(p.lon, p.lat);
  const nearest = CANDIDATES.map((s) => ({ s, d: separation(p.lon, p.lat, s.lon, s.lat) })).sort(
    (a, b) => a.d - b.d
  )[0]!;
  return (
    <svg
      viewBox="0 0 320 320"
      className="h-auto w-full max-w-[20rem]"
      role="img"
      aria-label={label}
    >
      <circle
        cx={PC}
        cy={PC}
        r={150}
        style={{ fill: 'color-mix(in oklch, var(--fg) 4%, var(--bg))' }}
      />
      {Object.entries(CONSTELLATION_LINES)
        .filter(([id]) => POLE_CONS.includes(id))
        .map(([id, segs]) =>
          segs.map((seg, i) => {
            const pts = seg.filter(([, lat]) => lat > 52);
            if (pts.length < 2) return null;
            return (
              <path
                key={`${id}${i}`}
                d={pts
                  .map(([lon, lat], j) => {
                    const [x, y] = polar(lon, lat);
                    return `${j ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
                  })
                  .join('')}
                style={{ fill: 'none', stroke: 'var(--fg)', strokeWidth: 0.8, opacity: 0.35 }}
              />
            );
          })
        )}
      {POLE_STARS.map((s) => {
        const [x, y] = polar(s.lon, s.lat);
        return (
          <circle
            key={s.hip}
            cx={x}
            cy={y}
            r={starRadius(s.mag, 0.9)}
            style={{ fill: 'var(--fg)' }}
          />
        );
      })}
      {/* Đường đi của cực trong một vòng tuế sai (≈ 25.800 năm), vẽ với độ nghiêng trục hiện nay */}
      <circle
        cx={PC}
        cy={PC}
        r={obliquity(2000) * PR}
        style={{ fill: 'none', stroke: 'var(--accent)', strokeWidth: 1.2, strokeDasharray: '4 4' }}
      />
      {ticks.map((ty) => {
        const q = northPoleAt(ty);
        const [x, y] = polar(q.lon, q.lat);
        return (
          <g key={ty}>
            <circle cx={x} cy={y} r={2} style={{ fill: 'var(--accent)' }} />
            <text
              x={x + (x > PC ? 5 : -5)}
              y={y + 4}
              textAnchor={x > PC ? 'start' : 'end'}
              style={{ fontSize: 9, fill: 'var(--muted)' }}
            >
              {formatAstroYear(ty, locale)}
            </text>
          </g>
        );
      })}
      {['Polaris', 'Thuban', 'Vega', 'Deneb', 'Alderamin'].map((name) => {
        const s = CANDIDATES.find((c) => c.name === name);
        if (!s) return null;
        const [x, y] = polar(s.lon, s.lat);
        return (
          <text
            key={name}
            x={x + 6}
            y={y - 5}
            style={{ fontSize: 10, fill: 'var(--fg)', opacity: 0.8 }}
          >
            {name}
          </text>
        );
      })}
      <circle
        cx={px}
        cy={py}
        r={7}
        className="bio-mv"
        style={{ fill: 'none', stroke: 'var(--accent)', strokeWidth: 2.5 }}
      />
      <line
        x1={px - 11}
        x2={px + 11}
        y1={py}
        y2={py}
        style={{ stroke: 'var(--accent)', strokeWidth: 1.5 }}
      />
      <line
        x1={px}
        x2={px}
        y1={py - 11}
        y2={py + 11}
        style={{ stroke: 'var(--accent)', strokeWidth: 1.5 }}
      />
      <text x={PC} y={PC + 4} textAnchor="middle" style={{ fontSize: 9, fill: 'var(--muted)' }}>
        ✕
      </text>
      <text x={6} y={314} style={{ fontSize: 10, fill: 'var(--muted)' }}>
        {t('sky.poleMapLegend', { star: nearest.s.name ?? '' })}
      </text>
    </svg>
  );
}

/**
 * Tuế sai: kéo năm để thấy cực Bắc thiên cầu vẽ vòng quanh cực hoàng đạo (sao Bắc Cực đổi dần) và điểm
 * xuân phân trôi qua các chòm. Năm nằm trên URL (`?year=`).
 */
export function PrecessionExplorer() {
  const t = useTranslations('astronomy');
  const locale = useLocale();
  const thisYear = Number(useToday().slice(0, 4));
  const [param, setParam] = useUrlParam('year');
  const parsed = Number(param);
  const year =
    param !== null && Number.isFinite(parsed) && parsed >= MIN && parsed <= MAX
      ? Math.round(parsed)
      : thisYear;
  const setYear = (y: number) => setParam(y === thisYear ? null : String(y));
  const eq = equinoxAt(year);
  const eqIn = constellationAt(eq);
  const p = northPoleAt(year);
  const nearest = CANDIDATES.map((s) => ({ s, d: separation(p.lon, p.lat, s.lon, s.lat) })).sort(
    (a, b) => a.d - b.d
  )[0]!;
  const y = formatAstroYear(year, locale);
  const n = (v: number) => formatNumber(Math.round(v * 10) / 10, locale);

  return (
    <section
      aria-label={t('sky.precessionTitle')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <label className="block space-y-1.5">
        <span className="hud-label block text-muted">
          {t('sky.year')}: <span className="text-fg">{y}</span>
        </span>
        <input
          type="range"
          min={MIN}
          max={MAX}
          step={10}
          value={year}
          aria-valuetext={y}
          onChange={(e) => setYear(Number(e.target.value))}
          className="w-full accent-[var(--accent)]"
        />
      </label>
      <div role="group" aria-label={t('sky.presets')} className="flex flex-wrap gap-1.5">
        {PRESETS.map(({ id, year: py }) => ({ id, year: id === 'today' ? thisYear : py })).map(
          (pr) => (
            <button
              key={pr.id}
              type="button"
              aria-pressed={year === pr.year}
              onClick={() => setYear(pr.year)}
              className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
            >
              {t(`sky.preset.${pr.id}`)}
            </button>
          )
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div className="space-y-2">
          <p className="hud-label text-muted">{t('sky.poleTitle')}</p>
          <div className="flex justify-center rounded-2xl border border-border bg-bg p-2">
            <PoleMap year={year} label={t('sky.poleAria', { year: y })} />
          </div>
        </div>
        <div className="min-w-0 space-y-2">
          <p className="hud-label text-muted">{t('sky.equinoxTitle')}</p>
          <div className="rounded-2xl border border-border bg-bg p-2">
            <EclipticStrip
              center={eq}
              span={90}
              latRange={18}
              highlight={eqIn}
              signStart={eq}
              markers={[
                {
                  id: 'eq',
                  lon: eq,
                  lat: 0,
                  color: 'var(--accent)',
                  label: t('sky.equinoxMark'),
                  line: true,
                },
              ]}
              label={t('sky.equinoxAria', { year: y, con: t(`con.${eqIn}`) })}
            />
          </div>
          <dl
            aria-live="polite"
            className="grid gap-2 text-sm sm:grid-cols-2 [&>div]:rounded-2xl [&>div]:border [&>div]:border-border [&>div]:p-3"
          >
            <div>
              <dt className="text-muted">{t('sky.equinoxIn')}</dt>
              <dd className="font-display text-lg font-semibold">{t(`con.${eqIn}`)}</dd>
            </div>
            <div>
              <dt className="text-muted">{t('sky.poleStar')}</dt>
              <dd>
                <span className="font-display text-lg font-semibold">{nearest.s.name}</span>{' '}
                <span className="text-muted">
                  {nearest.d < 5
                    ? t('sky.poleStarNear', { d: n(nearest.d) })
                    : t('sky.poleStarFar', { d: n(nearest.d) })}
                </span>
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted">{t('sky.tilt')}</dt>
              <dd>{t('sky.tiltText', { e: n(obliquity(year)) })}</dd>
            </div>
          </dl>
        </div>
      </div>
      <p className="text-sm">
        {t(
          `sky.eraText.${eqIn === 'Ari' ? 'aries' : eqIn === 'Psc' ? 'pisces' : eqIn === 'Aqr' ? 'aquarius' : 'other'}`,
          { con: t(`con.${eqIn}`) }
        )}
      </p>
      <p className="text-xs text-muted">{t('sky.precessionNote')}</p>
    </section>
  );
}
