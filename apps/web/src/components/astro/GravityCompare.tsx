'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { type GravityBody, gravityTable, julianDayOf } from '@/lib/astro';
import { formatNumber } from '@/lib/format';
import { useToday } from '@/lib/use-today';

const MODES = ['tidal', 'pull'] as const;
type Mode = (typeof MODES)[number];

/** a × 10^n, phần mũ viết bằng chữ số nhỏ */
function Sci({ v, locale }: { v: number; locale: string }) {
  const n = Math.floor(Math.log10(v));
  const a = v / 10 ** n;
  return (
    <span className="tabular font-mono whitespace-nowrap">
      {formatNumber(Math.round(a * 10) / 10, locale)} × 10<sup>{n}</sup>
    </span>
  );
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** 10 mũ n viết bằng chữ số nhỏ Unicode, dùng được trong chuỗi dịch */
const pow10 = (n: number) =>
  `10${n < 0 ? '⁻' : ''}${[...String(Math.abs(n))].map((c) => SUP[Number(c)]).join('')}`;

/** Tỉ số: số thường nếu nhỏ, "10ⁿ" nếu lớn */
function ratioText(r: number, locale: string) {
  if (r < 1000) return formatNumber(Math.round(r * 10) / 10, locale);
  return pow10(Math.round(Math.log10(r)));
}

/**
 * Bác sĩ đỡ đẻ hay Sao Hoả? So lực hút và lực thuỷ triều lên em bé mới sinh từ người, toà nhà, Mặt Trăng,
 * Mặt Trời và các hành tinh vào một ngày cụ thể. Trục log vì các giá trị chênh nhau hàng chục bậc.
 */
export function GravityCompare() {
  const t = useTranslations('astronomy');
  const locale = useLocale();
  const today = useToday();
  const [date, setDate] = useState<string | null>(null);
  const [doctor, setDoctor] = useState(0.5);
  const [mode, setMode] = useState<Mode>('tidal');
  const iso = date ?? today;
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const rows = gravityTable(julianDayOf(y, m, d), doctor);
  const val = (id: GravityBody) => rows.find((r) => r.id === id)![mode];
  const values = rows.map((r) => r[mode]);
  const top = Math.ceil(Math.log10(Math.max(...values)));
  const bottom = Math.floor(Math.log10(Math.min(...values)));
  const w = (v: number) => ((Math.log10(v) - bottom) / (top - bottom)) * 100;
  const name = (id: GravityBody) => t(`tests.gravity.body.${id}`);

  return (
    <section
      aria-label={t('tests.gravity.title')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-sm">
          <span className="hud-label block text-muted">{t('tests.gravity.date')}</span>
          <input
            type="date"
            min="1900-01-01"
            max="2049-12-31"
            value={iso}
            onChange={(e) => {
              if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) setDate(e.target.value);
            }}
            className="w-full rounded-xl border border-border bg-bg px-3 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <label className="space-y-1 text-sm sm:col-span-2">
          <span className="hud-label block text-muted">
            {t('tests.gravity.doctor')}:{' '}
            <span className="text-fg">{formatNumber(doctor, locale)} m</span>
          </span>
          <input
            type="range"
            min={0.2}
            max={3}
            step={0.1}
            value={doctor}
            onChange={(e) => setDoctor(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </label>
      </div>
      <div role="group" aria-label={t('tests.gravity.mode')} className="flex flex-wrap gap-1.5">
        {MODES.map((md) => (
          <button
            key={md}
            type="button"
            aria-pressed={mode === md}
            onClick={() => setMode(md)}
            className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
          >
            {t(`tests.gravity.modes.${md}`)}
          </button>
        ))}
      </div>

      <table className="w-full text-sm">
        <caption className="sr-only">{t(`tests.gravity.modes.${mode}`)}</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">{t('tests.gravity.colBody')}</th>
            <th scope="col">{t('tests.gravity.colBar')}</th>
            <th scope="col">{t(`tests.gravity.unit.${mode}`)}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const human = r.id === 'doctor' || r.id === 'building';
            return (
              <tr key={r.id}>
                <th scope="row" className="w-32 py-1 pr-2 text-left font-medium">
                  {name(r.id)}
                </th>
                <td className="py-1">
                  <span className="relative block h-3.5 rounded-sm bg-surface-2">
                    <span
                      className="absolute inset-y-0 left-0 rounded-r-[4px]"
                      style={{
                        width: `${Math.max(w(r[mode]), 1)}%`,
                        background: human ? 'var(--fg)' : 'var(--accent)',
                      }}
                    />
                  </span>
                </td>
                <td className="w-36 py-1 pl-2 text-right">
                  <Sci v={r[mode]} locale={locale} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-xs text-muted">
        {t('tests.gravity.axis', {
          bottom: pow10(bottom),
          top: pow10(top),
          unit: t(`tests.gravity.unit.${mode}`),
        })}
      </p>

      <div aria-live="polite" className="space-y-2 rounded-2xl border border-border bg-bg p-4">
        <p>
          {t('tests.gravity.vsMars', {
            mode: t(`tests.gravity.modes.${mode}`).toLowerCase(),
            r: ratioText(val('doctor') / val('mars'), locale),
          })}
        </p>
        <p>
          {mode === 'pull'
            ? t('tests.gravity.pullText', {
                building: ratioText(val('building') / val('jupiter'), locale),
              })
            : t('tests.gravity.tidalText', {
                moon: ratioText(val('doctor') / val('moon'), locale),
                jupiter: ratioText(val('doctor') / val('jupiter'), locale),
              })}
        </p>
      </div>
      <p className="text-xs text-muted">{t('tests.gravity.note')}</p>
    </section>
  );
}
