'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { constellationWidths, fullMoons, julianDayOf, SIGNS, sunLongitudeJ2000 } from '@/lib/astro';
import { formatNumber } from '@/lib/format';
import { useToday } from '@/lib/use-today';

const LAYERS = ['moons', 'signs', 'cons'] as const;
type Layer = (typeof LAYERS)[number];

const C = 170;
const pt = (lon: number, r: number) => {
  const a = (lon * Math.PI) / 180;
  return [C + r * Math.cos(a), C - r * Math.sin(a)] as const;
};
function arc(from: number, to: number, r: number) {
  const [x1, y1] = pt(from, r);
  const [x2, y2] = pt(to, r);
  const large = (((to - from) % 360) + 360) % 360 > 180 ? 1 : 0;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${large} 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/**
 * Vì sao là 12: ba lớp chồng lên cùng một vòng hoàng đạo. Vị trí Mặt Trời ở mỗi lần trăng tròn trong
 * năm (≈ 12 lần), 12 cung đều nhau 30° do người Babylon đặt, và 13 chòm sao thật rộng hẹp không đều.
 */
export function WhyTwelve() {
  const t = useTranslations('astronomy');
  const locale = useLocale();
  const [on, setOn] = useState<Record<Layer, boolean>>({ moons: true, signs: true, cons: false });
  const year = Number(useToday().slice(0, 4));
  const moons = useMemo(
    () =>
      fullMoons(julianDayOf(year, 1, 1), julianDayOf(year + 1, 1, 1)).map((jd) =>
        sunLongitudeJ2000(jd)
      ),
    [year]
  );
  const widths = constellationWidths();
  const n = (v: number) => formatNumber(Math.round(v * 10) / 10, locale);
  const toggle = (l: Layer) => setOn((s) => ({ ...s, [l]: !s[l] }));
  const last = LAYERS.filter((l) => on[l]).at(-1) ?? null;

  return (
    <section
      aria-label={t('zodiac.whyTitle')}
      className="hud-frame grid gap-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)]"
    >
      <div className="space-y-3">
        <div role="group" aria-label={t('zodiac.layers')} className="flex flex-wrap gap-1.5">
          {LAYERS.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={on[l]}
              onClick={() => toggle(l)}
              className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
            >
              {t(`zodiac.layer.${l}`)}
            </button>
          ))}
        </div>
        <svg
          viewBox="0 0 340 340"
          className="mx-auto h-auto w-full max-w-[21rem]"
          role="img"
          aria-label={t('zodiac.wheelAria', { moons: moons.length })}
        >
          <circle cx={C} cy={C} r={150} style={{ fill: 'none', stroke: 'var(--border)' }} />
          {on.cons &&
            widths.map((c, i) => {
              const [lx, ly] = pt(c.from + c.width / 2, 135);
              return (
                <g key={c.id}>
                  <path
                    d={arc(c.from + 0.5, c.from + c.width - 0.5, 150)}
                    style={{
                      fill: 'none',
                      stroke: c.id === 'Oph' ? 'var(--fg)' : 'var(--accent)',
                      strokeWidth: 12,
                      opacity: i % 2 ? 0.55 : 0.9,
                    }}
                  />
                  <text
                    x={lx}
                    y={ly + 3}
                    textAnchor="middle"
                    style={{ fontSize: c.width < 10 ? 7.5 : 9, fill: 'var(--fg)' }}
                  >
                    {t(`con.${c.id}`)}
                  </text>
                </g>
              );
            })}
          {on.signs &&
            SIGNS.map((s, i) => {
              const from = i * 30;
              const [lx, ly] = pt(from + 15, 98);
              const [ax, ay] = pt(from, 82);
              const [bx, by] = pt(from, 118);
              return (
                <g key={s}>
                  <path
                    d={arc(from + 1, from + 29, 112)}
                    style={{
                      fill: 'none',
                      stroke: 'var(--muted)',
                      strokeWidth: 10,
                      opacity: i % 2 ? 0.35 : 0.55,
                    }}
                  />
                  <line
                    x1={ax}
                    y1={ay}
                    x2={bx}
                    y2={by}
                    style={{ stroke: 'var(--muted)', strokeWidth: 1 }}
                  />
                  <text
                    x={lx}
                    y={ly + 3}
                    textAnchor="middle"
                    style={{ fontSize: 8.5, fill: 'var(--fg)' }}
                  >
                    {t(`sign.${s}`)}
                  </text>
                </g>
              );
            })}
          {on.moons &&
            moons.map((lon, i) => {
              const [x, y] = pt(lon, 64);
              const [tx, ty] = pt(lon, 50);
              return (
                <g key={i}>
                  <circle
                    cx={x}
                    cy={y}
                    r={6}
                    style={{ fill: '#e5e7eb', stroke: '#6b7280', strokeWidth: 1 }}
                  />
                  <text
                    x={tx}
                    y={ty + 3}
                    textAnchor="middle"
                    style={{ fontSize: 8, fill: 'var(--muted)' }}
                  >
                    {i + 1}
                  </text>
                </g>
              );
            })}
          <circle cx={C} cy={C} r={10} style={{ fill: '#f5a524' }} />
        </svg>
      </div>

      <div className="space-y-4">
        <div aria-live="polite" className="space-y-2 rounded-2xl border border-border bg-bg p-4">
          {last === null ? (
            <p className="text-muted">{t('zodiac.layerNone')}</p>
          ) : (
            <>
              <h3 className="font-display text-lg font-semibold">{t(`zodiac.layer.${last}`)}</h3>
              <p>
                {t(`zodiac.layerText.${last}`, {
                  moons: moons.length,
                  year,
                })}
              </p>
            </>
          )}
        </div>
        {on.cons && (
          <div className="space-y-1.5">
            <p className="hud-label text-muted">{t('zodiac.widthTitle')}</p>
            <ul className="space-y-1 text-sm" aria-label={t('zodiac.widthTitle')}>
              {widths.map((c) => (
                <li
                  key={c.id}
                  className="grid grid-cols-[6.5rem_minmax(0,1fr)_3.5rem] items-center gap-2"
                >
                  <span className={c.id === 'Oph' ? 'font-semibold' : ''}>{t(`con.${c.id}`)}</span>
                  <span className="relative h-3 rounded-sm bg-surface-2">
                    <span
                      className="absolute inset-y-0 left-0 rounded-r-[4px]"
                      style={{
                        width: `${(c.width / 45) * 100}%`,
                        background: c.id === 'Oph' ? 'var(--fg)' : 'var(--accent)',
                      }}
                    />
                    <span
                      aria-hidden
                      className="absolute inset-y-[-3px] w-px bg-fg"
                      style={{ left: `${(30 / 45) * 100}%` }}
                    />
                  </span>
                  <span className="tabular text-right font-mono">{n(c.width)}°</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted">{t('zodiac.widthNote')}</p>
          </div>
        )}
      </div>
    </section>
  );
}
