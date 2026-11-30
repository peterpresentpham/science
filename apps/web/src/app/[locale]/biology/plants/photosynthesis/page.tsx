import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Prediction } from '@/components/biology/Prediction';
import { PhotosynthesisLab } from '@/components/plants/PhotosynthesisLab';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title:
      'Farquhar, von Caemmerer & Berry (1980), Planta: a biochemical model of photosynthetic CO₂ assimilation in leaves of C3 species',
    href: 'https://doi.org/10.1007/BF00386231',
  },
  {
    title:
      'Bernacchi et al. (2001), Plant, Cell & Environment: improved temperature response functions for models of Rubisco-limited photosynthesis',
    href: 'https://doi.org/10.1111/j.1365-3040.2001.00668.x',
  },
  {
    title:
      'McCree (1972), Agricultural Meteorology: the action spectrum, absorptance and quantum yield of photosynthesis in crop plants',
    href: 'https://doi.org/10.1016/0002-1571(71)90022-7',
  },
  { title: 'Wikipedia: Photosynthesis', href: 'https://en.wikipedia.org/wiki/Photosynthesis' },
];

const PATH = '/biology/plants/photosynthesis/';
const FACTS = ['green', 'shade', 'rubisco', 'night'] as const;

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/plants/photosynthesis'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'plants.photo' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: PATH,
    title: t('title'),
    description: m('photosynthesisDescription'),
  });
}

/** Nhà máy lá: quang hợp phụ thuộc ánh sáng, CO₂, nhiệt độ; yếu tố giới hạn. */
export default async function PhotosynthesisPage({
  params,
}: PageProps<'/[locale]/biology/plants/photosynthesis'>) {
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
          [t('photo.title'), PATH],
        ])}
      />
      <JsonLd data={articleLd(locale, PATH, t('photo.title'), m('photosynthesisDescription'), 6)} />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('leaf.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('photo.title')}
        </h1>
        <p className="text-lg text-muted">{t('photo.intro')}</p>
      </header>

      <div className="grid gap-3 lg:grid-cols-2">
        <Prediction ns="plants.photo.q.double" />
        <Prediction ns="plants.photo.q.dark" />
      </div>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('photo.labTitle')}</h2>
          <p className="text-muted">{t('photo.labIntro')}</p>
        </div>
        <PhotosynthesisLab />
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold">{t('photo.factsTitle')}</h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {FACTS.map((f) => (
            <li
              key={f}
              className="space-y-1 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <h3 className="font-display text-lg font-semibold">{t(`photo.facts.${f}.title`)}</h3>
              <p>{t(`photo.facts.${f}.text`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="space-y-3 border-t border-border pt-6 text-sm">
        <p className="max-w-3xl text-muted">{t('photo.draft')}</p>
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
