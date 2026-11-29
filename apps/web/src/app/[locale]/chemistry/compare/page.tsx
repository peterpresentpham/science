import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { CompareView } from '@/components/compare/CompareView';
import { breadcrumbLd, JsonLd, webAppLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/chemistry/compare'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'compare' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/chemistry/compare/',
    title: t('title'),
    description: m('compareDescription'),
  });
}

/** Trang tĩnh; danh sách nguyên tố nằm trên query string (?z=11,19,37) và được đọc ở client. */
export default async function ComparePage({ params }: PageProps<'/[locale]/chemistry/compare'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('compare');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-6xl space-y-6">
      <JsonLd
        data={[
          breadcrumbLd(locale, [
            [m('home'), '/'],
            [m('chemistry'), '/chemistry/'],
            [t('title'), '/chemistry/compare/'],
          ]),
          webAppLd(locale, '/chemistry/compare/', t('title'), m('compareDescription')),
        ]}
      />
      <header className="space-y-2">
        <h1 className="font-display text-4xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-muted">{t('intro')}</p>
      </header>
      <CompareView />
    </article>
  );
}
