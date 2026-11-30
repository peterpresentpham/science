import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { HadronBuilder } from '@/components/physics/HadronBuilder';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  { title: 'Particle Data Group: Review of Particle Physics', href: 'https://pdg.lbl.gov/' },
  { title: 'Wikipedia: Hadron', href: 'https://en.wikipedia.org/wiki/Hadron' },
  {
    title: 'Wikipedia: Color confinement',
    href: 'https://en.wikipedia.org/wiki/Color_confinement',
  },
  { title: 'Wikipedia: Exotic hadron', href: 'https://en.wikipedia.org/wiki/Exotic_hadron' },
];

const PATH = '/physics/hadrons/';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/physics/hadrons'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'physics.builder' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: PATH,
    title: t('title'),
    description: m('hadronsDescription'),
  });
}

/** Dựng hadron từ quark: điều kiện không màu, điện tích, hadron có thật. */
export default async function HadronsPage({ params }: PageProps<'/[locale]/physics/hadrons'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('physics.builder');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-5xl space-y-12">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('physics'), '/physics/'],
          [t('title'), PATH],
        ])}
      />
      <JsonLd data={articleLd(locale, PATH, t('title'), m('hadronsDescription'), 6)} />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('eyebrow')}</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-balance">
          {t('title')}
        </h1>
        <p className="text-lg text-muted">{t('intro')}</p>
      </header>

      <HadronBuilder />

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold">{t('factsTitle')}</h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {(['colour', 'mass', 'top'] as const).map((f) => (
            <li
              key={f}
              className="space-y-1 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <h3 className="font-display text-lg font-semibold">{t(`facts.${f}.title`)}</h3>
              <p>{t(`facts.${f}.text`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="space-y-3 border-t border-border pt-6 text-sm">
        <p className="max-w-3xl text-muted">{t('draft')}</p>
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
