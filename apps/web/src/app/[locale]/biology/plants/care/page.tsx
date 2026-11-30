import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { MythCards } from '@/components/biology/MythCards';
import { PlantDoctor } from '@/components/plants/PlantDoctor';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { PLANT_MYTHS } from '@/lib/plants';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title: 'University of Maryland Extension: Indoor Plant Problems – Nonliving',
    href: 'https://extension.umd.edu/resources/yard-garden/indoor-plants/indoor-plant-problems-nonliving',
  },
  {
    title:
      'Iowa State University Extension: Diagnosing Houseplant Problems Related to Poor Culture',
    href: 'https://yardandgarden.extension.iastate.edu/how-to/diagnosing-houseplant-problems-related-poor-culture',
  },
];

const PATH = '/biology/plants/care/';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/plants/care'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'plants.care' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: PATH,
    title: t('title'),
    description: m('plantCareDescription'),
  });
}

/** Bác sĩ cây, và hiểu lầm hay sự thật về cây cảnh. */
export default async function PlantCarePage({
  params,
}: PageProps<'/[locale]/biology/plants/care'>) {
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
          [t('care.title'), PATH],
        ])}
      />
      <JsonLd data={articleLd(locale, PATH, t('care.title'), m('plantCareDescription'), 6)} />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('hub.partB')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('care.title')}
        </h1>
        <p className="text-lg text-muted">{t('care.intro')}</p>
      </header>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('care.doctor.title')}</h2>
          <p className="text-muted">{t('care.doctor.intro')}</p>
        </div>
        <PlantDoctor />
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('care.myths.title')}</h2>
          <p className="text-muted">{t('care.myths.intro')}</p>
        </div>
        <MythCards myths={PLANT_MYTHS} items="plants.care.myths.items" />
      </section>

      <footer className="space-y-3 border-t border-border pt-6 text-sm">
        <p className="max-w-3xl text-muted">{t('care.draft')}</p>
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
