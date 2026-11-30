import { ELECTRON_MASS_EV, fractionText, hadronsWith, isFermion } from '@science/physics';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { PhotoFigure } from '@/components/ui/Photo';
import { Link } from '@/i18n/navigation';
import { cn, formatNumber } from '@/lib/format';
import { findPhoto } from '@/lib/photos';
import {
  formatMass,
  formatSci,
  formatUncertainty,
  kindColor,
  PARTICLE_BY_SLUG,
  particleHref,
  PARTICLES,
} from '@/lib/physics';
import { pageMetadata } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return PARTICLES.map((p) => ({ slug: p.slug }));
}

const PROTON_MASS_EV = 938.272e6;

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/physics/particle/[slug]'>): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = PARTICLE_BY_SLUG.get(slug);
  if (!p) return {};
  const l = locale === 'vi' ? 'vi' : 'en';
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: `/physics/particle/${slug}/`,
    title: m('particleTitle', { name: p.name[l], symbol: p.symbol }),
    description: m('particleDescription', {
      name: p.name[l],
      symbol: p.symbol,
      mass: formatMass(p.mass, locale),
      charge: fractionText(p.charge, true),
      spin: fractionText(p.spin),
    }),
    type: 'article',
  });
}

/** Trang một hạt cơ bản: số liệu, lực tham gia, độ bền, lịch sử phát hiện, hadron chứa nó. */
export default async function ParticlePage({
  params,
}: PageProps<'/[locale]/physics/particle/[slug]'>) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const p = PARTICLE_BY_SLUG.get(slug);
  if (!p) notFound();
  const l = locale === 'vi' ? 'vi' : 'en';
  const t = await getTranslations('physics.particle');
  const ts = await getTranslations('physics.sm');
  const tf = await getTranslations('physics.force');
  const m = await getTranslations('meta');

  const index = PARTICLES.indexOf(p);
  const prev = PARTICLES[index - 1];
  const next = PARTICLES[index + 1];
  const color = kindColor(p.kind);
  const hadrons = p.kind === 'quark' ? hadronsWith(p.slug) : [];
  const photo = findPhoto('particles', p.slug);
  const unc = formatUncertainty(p.mass, locale);

  const stability =
    p.stability.kind === 'stable'
      ? t('stable')
      : p.stability.kind === 'confined'
        ? t('confined')
        : t('lifetime', { value: formatSci(p.stability.seconds, locale) });

  const rows: Array<[string, React.ReactNode]> = [
    [
      t('mass'),
      <>
        {formatMass(p.mass, locale)}
        {unc && <span className="text-muted"> {unc}</span>}
        {p.mass.ev > 0 && !p.mass.upperLimit && (
          <span className="block text-xs text-muted">
            {p.mass.ev < PROTON_MASS_EV
              ? t('vsElectron', { n: formatNumber(p.mass.ev / ELECTRON_MASS_EV, locale, 1) })
              : t('vsProton', { n: formatNumber(p.mass.ev / PROTON_MASS_EV, locale, 1) })}
          </span>
        )}
      </>,
    ],
    [t('charge'), `${fractionText(p.charge, true)} e`],
    [t('spin'), `${fractionText(p.spin)} ħ · ${isFermion(p) ? t('fermion') : t('boson')}`],
    [t('kind'), ts(`kind.${p.kind}`)],
    ...(p.generation ? [[t('generation'), String(p.generation)] as [string, string]] : []),
    [t('color'), p.colorCharge ? t('yes') : t('no')],
    [t('feels'), p.feels.length ? p.feels.map((f) => tf(f)).join(', ') : t('feelsNone')],
    ...(p.carries ? [[t('carries'), tf(p.carries)] as [string, string]] : []),
    [t('stability'), stability],
    [t('antiparticle'), p.antiSymbol ?? t('selfAnti')],
  ];

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('physics'), '/physics/'],
          [ts('title'), '/physics/particles/'],
          [`${p.name[l]} (${p.symbol})`, `/physics/particle/${p.slug}/`],
        ])}
      />
      <Link
        href="/physics/particles"
        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm text-muted hover:bg-surface-2 hover:text-fg"
      >
        <ArrowLeft className="size-4" aria-hidden /> {t('back')}
      </Link>

      <header className="flex items-center gap-5">
        <span
          className="flex size-24 shrink-0 items-center justify-center rounded-3xl border-2 font-display text-5xl font-semibold shadow-card"
          style={{
            borderColor: color,
            backgroundColor: `color-mix(in oklch, ${color} 12%, var(--surface))`,
            color: `color-mix(in oklch, ${color} 60%, var(--fg))`,
          }}
        >
          {p.symbol}
        </span>
        <div className="space-y-1">
          <p className="font-mono text-xs tracking-wide text-accent uppercase">
            {ts(`kind.${p.kind}`)}
            {p.generation
              ? ` · ${ts('generation', { n: ['I', 'II', 'III'][p.generation - 1]! })}`
              : ''}
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight">{p.name[l]}</h1>
        </div>
      </header>

      <p className="text-lg">{p.summary[l]}</p>

      <dl className="grid gap-x-6 gap-y-3 rounded-2xl border border-border bg-surface p-5 shadow-card sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="tabular font-mono text-sm">{v}</dd>
          </div>
        ))}
      </dl>
      {p.kind === 'quark' && <p className="text-xs text-muted">{t('quarkMassNote')}</p>}
      {p.mass.upperLimit && <p className="text-xs text-muted">{t('neutrinoMassNote')}</p>}

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold">{t('discovered')}</h2>
        <p>
          <span className="tabular font-mono font-semibold">{p.discovered.year}</span>
          {' · '}
          {p.discovered.where[l]}
        </p>
      </section>

      {photo && (
        <PhotoFigure
          photo={photo}
          locale={l}
          alt={t('photoAlt', { name: p.name[l] })}
          sizes="(min-width: 768px) 46rem, 100vw"
          className="mx-auto h-auto max-h-[30rem] w-full object-contain"
        />
      )}

      {hadrons.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold">{t('hadrons')}</h2>
          <p className="text-sm text-muted">{t('hadronsIntro')}</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {hadrons.map((h) => (
              <li
                key={h.slug}
                className="flex items-baseline justify-between gap-3 rounded-xl border border-border bg-surface px-3 py-2 text-sm"
              >
                <span>
                  <span className="font-mono font-semibold">{h.symbol}</span> {h.name[l]}
                  <span className="block text-xs text-muted">
                    {h.family === 'baryon' ? t('baryon') : t('meson')} · {h.content}
                  </span>
                </span>
                <span className="tabular font-mono text-xs text-muted">
                  {formatNumber(h.massEv / 1e6, locale, 1)} MeV
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="flex justify-between gap-4 border-t border-border pt-4 text-sm">
        {prev ? (
          <Link href={particleHref(prev.slug)} className="underline underline-offset-2">
            ← {prev.name[l]}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={particleHref(next.slug)}
            className={cn('text-right underline underline-offset-2')}
          >
            {next.name[l]} →
          </Link>
        )}
      </nav>
      <p className="text-xs text-muted">{ts('source')}</p>
    </article>
  );
}
