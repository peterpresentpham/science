import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Prediction } from '@/components/biology/Prediction';
import { TerrariumBuilder } from '@/components/plants/TerrariumBuilder';
import { TerrariumLab } from '@/components/plants/TerrariumLab';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title:
      'Farquhar, von Caemmerer & Berry (1980), Planta: a biochemical model of photosynthetic CO₂ assimilation in leaves of C3 species',
    href: 'https://doi.org/10.1007/BF00386231',
  },
  { title: 'Wikipedia: Terrarium', href: 'https://en.wikipedia.org/wiki/Terrarium' },
  { title: 'Wikipedia: Wardian case', href: 'https://en.wikipedia.org/wiki/Wardian_case' },
  {
    title: 'Wikipedia: Vapour pressure of water',
    href: 'https://en.wikipedia.org/wiki/Vapour_pressure_of_water',
  },
];

const PATH = '/biology/plants/terrarium/';
const FACTS = ['co2', 'water', 'sun', 'ward'] as const;

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/plants/terrarium'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'plants.jar' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: PATH,
    title: t('title'),
    description: m('terrariumDescription'),
  });
}

/** Bình cây: mô phỏng CO₂, nước, nhiệt độ, và tự dựng bình. */
export default async function TerrariumPage({
  params,
}: PageProps<'/[locale]/biology/plants/terrarium'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('plants');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-6xl space-y-12">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('biology'), '/biology/'],
          [t('hub.eyebrow'), '/biology/plants/'],
          [t('jar.title'), PATH],
        ])}
      />
      <JsonLd data={articleLd(locale, PATH, t('jar.title'), m('terrariumDescription'), 6)} />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('hub.partB')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('jar.title')}
        </h1>
        <p className="text-lg text-muted">{t('jar.intro')}</p>
      </header>

      <Prediction ns="plants.jar.q" />

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('jar.labTitle')}</h2>
          <p className="text-muted">{t('jar.labIntro')}</p>
        </div>
        <TerrariumLab />
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('jar.builder.title')}</h2>
          <p className="text-muted">{t('jar.builder.intro')}</p>
        </div>
        <TerrariumBuilder />
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold">{t('jar.factsTitle')}</h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {FACTS.map((f) => (
            <li
              key={f}
              className="space-y-1 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <h3 className="font-display text-lg font-semibold">{t(`jar.facts.${f}.title`)}</h3>
              <p>{t(`jar.facts.${f}.text`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="space-y-3 border-t border-border pt-6 text-sm">
        <p className="max-w-3xl text-muted">{t('jar.draft')}</p>
        <h2 className="font-medium">{t('sourcesTitle')}</h2>
        <ul className="space-y-1 text-muted">
          {SOURCES.map((s) => (
            <li key={s.href}>
              <a
                href={s.href}
                className="inline-flex items-center gap-1 hover:text-fg hover:underline"
                rel="noopener noreferrer"
                target="_blank"
              >
                {s.title}
                <ExternalLink className="size-3 shrink-0" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </article>
  );
}
