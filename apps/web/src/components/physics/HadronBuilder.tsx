'use client';

import {
  ANTI,
  BUILD_QUARKS,
  combineQuarks,
  HADRONS,
  MAX_QUARKS,
  PARTICLE_BY_SLUG,
  quarkThirds,
} from '@science/physics';
import { useLocale, useTranslations } from 'next-intl';

import { formatMass } from '@/lib/physics';
import { useUrlParam } from '@/lib/url-state';

const ALL = [...BUILD_QUARKS, ...BUILD_QUARKS.map((q) => `${ANTI}${q}`)];
const chip =
  'rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 aria-pressed:border-accent aria-pressed:bg-accent/10';

/** Dựng hadron: chọn tối đa 3 quark hay phản quark; lưu ở `?quarks=`. */
export function HadronBuilder() {
  const t = useTranslations('physics.builder');
  const locale = useLocale() as 'vi' | 'en';
  const [param, setParam] = useUrlParam('quarks');
  const quarks = (param?.split(',') ?? []).filter((q) => ALL.includes(q)).slice(0, MAX_QUARKS);
  const result = combineQuarks(quarks);
  const set = (next: readonly string[]) => setParam(next.length ? next.join(',') : null);

  const name = (q: string) => {
    const anti = q.startsWith(ANTI);
    const particle = PARTICLE_BY_SLUG.get(anti ? q.slice(ANTI.length) : q)!;
    return anti ? t('anti', { name: particle.name[locale] }) : particle.name[locale];
  };
  const thirds = (v: number) => `${v > 0 ? '+' : '−'}${Math.abs(v)}/3 e`;
  const whole = (v: number) => (v === 0 ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v)} e`);

  return (
    <section
      aria-label={t('title')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('examples')}>
        <span className="hud-label mr-1 text-muted">{t('examples')}</span>
        {HADRONS.map((h) => (
          <button key={h.slug} type="button" onClick={() => set(h.quarks)} className={chip}>
            {h.symbol}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {([0, 1] as const).map((anti) => (
          <div
            key={anti}
            className="space-y-2"
            role="group"
            aria-label={t(anti ? 'antis' : 'quarks')}
          >
            <p className="hud-label text-muted">{t(anti ? 'antis' : 'quarks')}</p>
            <div className="flex flex-wrap gap-1.5">
              {ALL.filter((q) => q.startsWith(ANTI) === Boolean(anti)).map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={quarks.length >= MAX_QUARKS}
                  onClick={() => set([...quarks, q])}
                  className={chip}
                >
                  {name(q)}{' '}
                  <span className="tabular text-xs text-muted">{thirds(quarkThirds(q))}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <p className="hud-label text-muted">{t('chosen', { n: quarks.length, max: MAX_QUARKS })}</p>
        <div className="flex min-h-9 flex-wrap items-center gap-1.5">
          {quarks.map((q, i) => (
            <button
              key={`${q}-${i}`}
              type="button"
              aria-label={t('remove', { name: name(q) })}
              onClick={() => set(quarks.filter((_, k) => k !== i))}
              className={chip}
            >
              {name(q)} ×
            </button>
          ))}
          {quarks.length > 0 && (
            <button type="button" onClick={() => set([])} className={chip}>
              {t('clear')}
            </button>
          )}
        </div>
      </div>
      <div className="space-y-1 rounded-2xl border border-border bg-bg p-4" aria-live="polite">
        {result.kind === 'incomplete' || result.kind === 'coloured' ? (
          <p>{t(`result.${result.kind}`)}</p>
        ) : (
          <>
            <p className="font-display text-xl font-semibold">{t(`result.${result.kind}`)}</p>
            <p className="text-sm">{t('charge', { q: whole(result.charge) })}</p>
            <p className="text-sm">
              {result.known
                ? t('known', {
                    name: result.known.name[locale],
                    symbol: result.known.symbol,
                    mass: formatMass({ ev: result.known.massEv }, locale),
                  })
                : t('unknown')}
            </p>
          </>
        )}
      </div>
      <p className="text-xs text-muted">{t('note')}</p>
    </section>
  );
}
