import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { BoxLab } from '@/components/physics/BoxLab';
import { DoubleSlit } from '@/components/physics/DoubleSlit';
import { TunnelLab } from '@/components/physics/TunnelLab';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title: 'Wikipedia: Double-slit experiment',
    href: 'https://en.wikipedia.org/wiki/Double-slit_experiment',
  },
  {
    title: 'Wikipedia: Particle in a box',
    href: 'https://en.wikipedia.org/wiki/Particle_in_a_box',
  },
  {
    title: 'Wikipedia: Rectangular potential barrier',
    href: 'https://en.wikipedia.org/wiki/Rectangular_potential_barrier',
  },
  {
    title: 'NIST: CODATA values of the fundamental constants',
    href: 'https://physics.nist.gov/cuu/Constants/',
  },
];

const PATH = '/physics/quantum/';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/physics/quantum'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'physics.quantum' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: PATH,
    title: t('title'),
    description: m('quantumDescription'),
  });
}

/** Ba mô phỏng lượng tử: khe Young từng hạt, hạt trong hộp, xuyên hầm. */
export default async function QuantumPage({ params }: PageProps<'/[locale]/physics/quantum'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('physics.quantum');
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
      <JsonLd data={articleLd(locale, PATH, t('title'), m('quantumDescription'), 6)} />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('eyebrow')}</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-balance">
          {t('title')}
        </h1>
        <p className="text-lg text-muted">{t('intro')}</p>
      </header>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('slit.title')}</h2>
          <p className="text-muted">{t('slit.intro')}</p>
        </div>
        <DoubleSlit />
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('box.title')}</h2>
          <p className="text-muted">{t('box.intro')}</p>
        </div>
        <BoxLab />
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('tunnel.title')}</h2>
          <p className="text-muted">{t('tunnel.intro')}</p>
        </div>
        <TunnelLab />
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
