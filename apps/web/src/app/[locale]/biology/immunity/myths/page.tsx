import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { ImmunityFooter } from '@/components/biology/ImmunityFooter';
import { MythCards } from '@/components/biology/MythCards';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { MYTHS } from '@/lib/bio';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/immunity/myths'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'biology.myths' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/biology/immunity/myths/',
    title: t('title'),
    description: m('mythsDescription'),
  });
}

/** Hiểu lầm hay sự thật: thẻ đoán trước rồi lật, mỗi thẻ kèm nguồn. */
export default async function MythsPage({ params }: PageProps<'/[locale]/biology/immunity/myths'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('biology');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-6xl space-y-10">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('biology'), '/biology/'],
          [t('immunity.eyebrow'), '/biology/immunity/'],
          [t('myths.title'), '/biology/immunity/myths/'],
        ])}
      />
      <JsonLd
        data={articleLd(
          locale,
          '/biology/immunity/myths/',
          t('myths.title'),
          m('mythsDescription'),
          5
        )}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('immunity.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('myths.title')}
        </h1>
        <p className="text-lg text-muted">{t('myths.intro')}</p>
      </header>

      <MythCards />

      <section className="max-w-3xl space-y-2">
        <h2 className="font-display text-2xl font-semibold">{t('myths.moreTitle')}</h2>
        <p>{t('myths.more1')}</p>
        <p>{t('myths.more2')}</p>
      </section>

      <ImmunityFooter sources={MYTHS.map((x) => x.source)} />
    </article>
  );
}
