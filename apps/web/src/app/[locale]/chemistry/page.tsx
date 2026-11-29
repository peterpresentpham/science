import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { PeriodicTable } from '@/components/periodic-table/PeriodicTable';
import { breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { ELEMENTS } from '@/lib/elements';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/chemistry'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/chemistry/',
    title: t('title'),
    description: t('description'),
  });
}

export default async function ChemistryHomePage({ params }: PageProps<'/[locale]/chemistry'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'meta' });
  return (
    <>
      <JsonLd
        data={breadcrumbLd(locale, [
          [t('home'), '/'],
          [t('chemistry'), '/chemistry/'],
        ])}
      />
      <PeriodicTable elements={ELEMENTS} />
    </>
  );
}
