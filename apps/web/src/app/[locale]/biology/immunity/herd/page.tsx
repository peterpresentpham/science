import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { HerdSim } from '@/components/biology/HerdSim';
import { ImmunityFooter } from '@/components/biology/ImmunityFooter';
import { Prediction } from '@/components/biology/Prediction';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title: 'Wikipedia: Herd immunity',
    href: 'https://en.wikipedia.org/wiki/Herd_immunity',
  },
  {
    title: 'Wikipedia: Basic reproduction number',
    href: 'https://en.wikipedia.org/wiki/Basic_reproduction_number',
  },
  {
    title:
      'Guerra et al. (2017), Lancet Infectious Diseases: The basic reproduction number (R0) of measles, a systematic review',
    href: 'https://doi.org/10.1016/S1473-3099(17)30307-9',
  },
  {
    title: 'WHO: Vaccines and immunization: What is vaccination?',
    href: 'https://www.who.int/news-room/questions-and-answers/item/vaccines-and-immunization-what-is-vaccination',
  },
];

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/immunity/herd'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'biology.herd' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/biology/immunity/herd/',
    title: t('title'),
    description: m('herdDescription'),
  });
}

/** Miễn dịch cộng đồng: mô phỏng dịch lan trong 400 người theo R0 và tỉ lệ đã tiêm. */
export default async function HerdPage({ params }: PageProps<'/[locale]/biology/immunity/herd'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('biology');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-6xl space-y-12">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('biology'), '/biology/'],
          [t('immunity.eyebrow'), '/biology/immunity/'],
          [t('herd.title'), '/biology/immunity/herd/'],
        ])}
      />
      <JsonLd
        data={articleLd(
          locale,
          '/biology/immunity/herd/',
          t('herd.title'),
          m('herdDescription'),
          6
        )}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('immunity.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('herd.title')}
        </h1>
        <p className="text-lg text-muted">{t('herd.intro')}</p>
      </header>

      <div className="max-w-2xl">
        <Prediction ns="biology.herd.q.measles" />
      </div>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('herd.labTitle')}</h2>
          <p className="text-muted">{t('herd.labIntro')}</p>
        </div>
        <HerdSim />
      </section>

      <section className="max-w-3xl space-y-2">
        <h2 className="font-display text-2xl font-semibold">{t('herd.moreTitle')}</h2>
        <p>{t('herd.more1')}</p>
        <p>{t('herd.more2')}</p>
      </section>

      <ImmunityFooter sources={SOURCES} />
    </article>
  );
}
