import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { HiggsHunt } from '@/components/physics/HiggsHunt';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title: 'CERN Open Data 5200: CMS Higgs-to-four-lepton candidate events (T. McCauley, CC0)',
    href: 'https://opendata.cern.ch/record/5200',
  },
  {
    title:
      'CMS Collaboration (2012), Physics Letters B: Observation of a new boson at a mass of 125 GeV',
    href: 'https://doi.org/10.1016/j.physletb.2012.08.021',
  },
  { title: 'Particle Data Group: Review of Particle Physics', href: 'https://pdg.lbl.gov/' },
];

const PATH = '/physics/higgs/';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/physics/higgs'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'physics.higgsHunt' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: PATH,
    title: t('title'),
    description: m('higgsDescription'),
  });
}

/** Đi tìm Higgs trong dữ liệu mở của CMS. */
export default async function HiggsPage({ params }: PageProps<'/[locale]/physics/higgs'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('physics.higgsHunt');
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
      <JsonLd data={articleLd(locale, PATH, t('title'), m('higgsDescription'), 6)} />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('eyebrow')}</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-balance">
          {t('title')}
        </h1>
        <p className="text-lg text-muted">{t('intro')}</p>
      </header>

      <HiggsHunt />

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold">{t('factsTitle')}</h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {(['mass', 'background', 'sigma'] as const).map((f) => (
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
