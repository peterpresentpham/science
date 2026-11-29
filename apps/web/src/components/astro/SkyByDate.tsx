'use client';

import { Pause, Play } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import {
  BODY_COLOR,
  constellationAt,
  julianDayOf,
  moonPosition,
  PLANET_IDS,
  planetPosition,
  SIGN_OF_CONSTELLATION,
  signAt,
  sunLongitude,
  sunLongitudeJ2000,
} from '@/lib/astro';
import { useUrlParam } from '@/lib/url-state';
import { useMediaQuery } from '@/lib/use-media-query';
import { useToday } from '@/lib/use-today';

import { EclipticStrip, type StripMarker } from './EclipticStrip';
import { OrbitView } from './OrbitView';

/** Ngày thứ i (0 = 1/1) của năm → [tháng, ngày] */
function monthDay(year: number, i: number): [number, number] {
  const d = new Date(Date.UTC(year, 0, 1 + i));
  return [d.getUTCMonth() + 1, d.getUTCDate()];
}
function dayIndex(year: number, m: number, d: number) {
  return Math.round((Date.UTC(year, m - 1, d) - Date.UTC(year, 0, 1)) / 86_400_000);
}
/** `?d=mm-dd` → số thứ tự ngày, null nếu không hợp lệ */
function parseDay(v: string | null, year: number): number | null {
  const m = /^(\d{2})-(\d{2})$/.exec(v ?? '');
  if (!m) return null;
  const i = dayIndex(year, Number(m[1]), Number(m[2]));
  return i >= 0 && i < 366 ? i : null;
}

/**
 * Bầu trời theo ngày: kéo ngày trong năm, xem Trái Đất ở đâu trên quỹ đạo và Mặt Trời đứng trước chòm
 * sao nào trên nền sao thật. Bật Mặt Trăng và hành tinh để thấy chúng cũng đi trong dải hoàng đạo.
 */
export function SkyByDate() {
  const t = useTranslations('astronomy');
  const locale = useLocale();
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const iso = useToday();
  const year = Number(iso.slice(0, 4));
  const today = dayIndex(year, Number(iso.slice(5, 7)), Number(iso.slice(8, 10)));
  const [param, setParam] = useUrlParam('d');
  const day = parseDay(param, year) ?? today;
  const [showBodies, setShowBodies] = useState(true);
  const [playing, setPlaying] = useState(false);
  const days = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1 ? 366 : 365;

  const setDay = (i: number) => {
    const [m, d] = monthDay(year, i);
    setParam(i === today ? null : `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  };

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const next = (day + 2) % days;
      setDay(next);
    }, 60);
    return () => clearInterval(id);
  });

  const [m, d] = monthDay(year, day);
  const jd = julianDayOf(year, m, d);
  const sunJ = sunLongitudeJ2000(jd);
  const sunIn = constellationAt(sunJ);
  const nightIn = constellationAt(sunJ + 180);
  const sign = signAt(sunLongitude(jd));

  const moon = moonPosition(jd);
  const bodies = [
    { id: 'moon', ...moon },
    ...PLANET_IDS.map((p) => ({ id: p, ...planetPosition(p, jd) })),
  ];

  const markers: StripMarker[] = [
    ...(showBodies
      ? bodies.map((b) => ({
          id: b.id,
          lon: b.lon,
          lat: b.lat,
          color: BODY_COLOR[b.id as keyof typeof BODY_COLOR],
          label: t(`body.${b.id}`),
          r: b.id === 'moon' ? 7 : 4.5,
        }))
      : []),
    { id: 'sun', lon: sunJ, lat: 0, color: BODY_COLOR.sun, label: t('body.sun'), r: 11 },
  ];
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(
    new Date(Date.UTC(year, m - 1, d))
  );
  const near = bodies.filter((b) => Math.abs(((b.lon - sunJ + 540) % 360) - 180) > 20);

  return (
    <section
      aria-label={t('zodiac.skyTitle')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          disabled={reduce}
          aria-pressed={playing}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 dark:text-bg"
        >
          {playing ? (
            <Pause className="size-4" aria-hidden />
          ) : (
            <Play className="size-4" aria-hidden />
          )}
          {playing ? t('zodiac.pause') : t('zodiac.play')}
        </button>
        <label className="flex min-w-60 flex-1 items-center gap-3 text-sm">
          <span className="w-28 shrink-0 font-medium">{date}</span>
          <input
            type="range"
            min={0}
            max={days - 1}
            value={day}
            aria-label={t('zodiac.dayAria')}
            aria-valuetext={date}
            onChange={(e) => setDay(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </label>
        <button
          type="button"
          onClick={() => setDay(today)}
          className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t('zodiac.today')}
        </button>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showBodies}
            onChange={(e) => setShowBodies(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          {t('zodiac.showBodies')}
        </label>
      </div>

      <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="flex justify-center">
          <OrbitView
            sunLon={sunJ}
            sunIn={sunIn}
            nightIn={nightIn}
            label={t('zodiac.orbitAria', {
              date,
              con: t(`con.${sunIn}`),
            })}
          />
        </div>
        <div className="min-w-0 space-y-3">
          <div className="rounded-2xl border border-border bg-bg p-2">
            <EclipticStrip
              center={sunJ}
              markers={markers}
              highlight={sunIn}
              label={t('zodiac.stripAria', { con: t(`con.${sunIn}`) })}
            />
          </div>
          <dl
            aria-live="polite"
            className="grid gap-2 text-sm sm:grid-cols-2 [&>div]:rounded-2xl [&>div]:border [&>div]:border-border [&>div]:p-3"
          >
            <div>
              <dt className="text-muted">{t('zodiac.sunIn')}</dt>
              <dd className="font-display text-lg font-semibold">{t(`con.${sunIn}`)}</dd>
            </div>
            <div>
              <dt className="text-muted">{t('zodiac.signIs')}</dt>
              <dd className="font-display text-lg font-semibold">
                {t(`sign.${sign}`)}
                {SIGN_OF_CONSTELLATION[sunIn] !== sign && (
                  <span className="ml-2 text-sm font-normal text-muted">
                    {t('zodiac.mismatch')}
                  </span>
                )}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted">{t('zodiac.midnight')}</dt>
              <dd>{t('zodiac.midnightText', { con: t(`con.${nightIn}`) })}</dd>
            </div>
          </dl>
        </div>
      </div>
      {showBodies && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label={t('zodiac.legend')}>
          {[{ id: 'sun' }, ...bodies].map((b) => (
            <li key={b.id} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-3 rounded-full"
                style={{ background: BODY_COLOR[b.id as keyof typeof BODY_COLOR] }}
              />
              {t(`body.${b.id}`)}
              {'lon' in b && (
                <span className="text-muted">
                  · {t(`con.${constellationAt(b.lon)}`)}
                  {!near.includes(b) && ` (${t('zodiac.nearSun')})`}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-muted">{t('zodiac.skyNote')}</p>
    </section>
  );
}
