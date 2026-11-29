'use client';

import { useLocale, useTranslations } from 'next-intl';

import {
  birthSky,
  BODY_COLOR,
  equinoxAt,
  julianDayOf,
  SIGN_OF_CONSTELLATION,
  sunLongitudeJ2000,
} from '@/lib/astro';
import { useUrlParam } from '@/lib/url-state';
import { useToday } from '@/lib/use-today';

import { EclipticStrip } from './EclipticStrip';

const RE = /^(\d{4})-(\d{2})-(\d{2})$/;
function parse(v: string | null): [number, number, number] | null {
  const m = RE.exec(v ?? '');
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (y < 1900 || y > 2099 || dt.getUTCMonth() !== mo - 1) return null;
  return [y, mo, d];
}

/**
 * "Tôi thuộc cung nào?" có ba câu trả lời: cung theo tử vi phương Tây (chia từ điểm xuân phân), cung
 * theo chiêm tinh Ấn Độ (chia theo sao cố định) và chòm sao Mặt Trời thật sự đứng trước theo ranh giới
 * IAU. Ngày nằm trên URL (`?date=yyyy-mm-dd`).
 */
export function BirthdayCheck() {
  const t = useTranslations('astronomy');
  const locale = useLocale();
  const today = useToday();
  const [param, setParam] = useUrlParam('date');
  const value = parse(param) ? param! : today;
  const [y, m, d] = parse(value)!;
  const sky = birthSky(y, m, d);
  const sunJ = sunLongitudeJ2000(julianDayOf(y, m, d));
  const same = SIGN_OF_CONSTELLATION[sky.constellation] === sky.tropical;
  const date = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(Date.UTC(y, m - 1, d)));

  const cards = [
    { key: 'tropical', value: t(`sign.${sky.tropical}`), note: t('sky.tropicalNote') },
    { key: 'sidereal', value: t(`sign.${sky.sidereal}`), note: t('sky.siderealNote') },
    { key: 'iau', value: t(`con.${sky.constellation}`), note: t('sky.iauNote') },
  ] as const;

  return (
    <section
      aria-label={t('sky.birthdayTitle')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <label className="flex flex-wrap items-center gap-3 text-sm">
        <span className="font-medium">{t('sky.birthday')}</span>
        <input
          type="date"
          min="1900-01-01"
          max="2099-12-31"
          value={value}
          onChange={(e) => {
            if (parse(e.target.value)) setParam(e.target.value === today ? null : e.target.value);
          }}
          className="rounded-xl border border-border bg-bg px-3 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      <ul className="grid gap-3 md:grid-cols-3" aria-live="polite">
        {cards.map((c) => (
          <li
            key={c.key}
            className={`space-y-1 rounded-2xl border p-4 ${c.key === 'iau' ? 'border-accent/60 bg-accent/5' : 'border-border'}`}
          >
            <p className="hud-label text-muted">{t(`sky.card.${c.key}`)}</p>
            <p className="font-display text-2xl font-semibold">{c.value}</p>
            <p className="text-sm text-muted">{c.note}</p>
          </li>
        ))}
      </ul>
      <p aria-live="polite">
        {same
          ? t('sky.sameText', { date, con: t(`con.${sky.constellation}`) })
          : t('sky.diffText', {
              date,
              sign: t(`sign.${sky.tropical}`),
              con: t(`con.${sky.constellation}`),
            })}
        {sky.constellation === 'Oph' && ` ${t('sky.ophText')}`}
      </p>
      <div className="rounded-2xl border border-border bg-bg p-2">
        <EclipticStrip
          center={sunJ}
          span={80}
          latRange={16}
          highlight={sky.constellation}
          signStart={equinoxAt(y)}
          markers={[
            { id: 'sun', lon: sunJ, lat: 0, color: BODY_COLOR.sun, label: t('body.sun'), r: 10 },
          ]}
          label={t('sky.birthdayAria', { date, con: t(`con.${sky.constellation}`) })}
        />
      </div>
      <p className="text-xs text-muted">{t('sky.birthdayNote')}</p>
    </section>
  );
}
