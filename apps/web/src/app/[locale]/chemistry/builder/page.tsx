import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { MoleculeBuilder } from '@/components/builder/MoleculeBuilder';
import { breadcrumbLd, JsonLd, webAppLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/chemistry/builder'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'builder' });
  return pageMetadata({
    locale,
    path: '/chemistry/builder/',
    title: t('title'),
    description: t('intro'),
  });
}

export default async function BuilderPage({ params }: PageProps<'/[locale]/chemistry/builder'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('builder');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-4xl space-y-6">
      <JsonLd
        data={[
          breadcrumbLd(locale, [
            [m('home'), '/'],
            [m('chemistry'), '/chemistry/'],
            [t('title'), '/chemistry/builder/'],
          ]),
          webAppLd(locale, '/chemistry/builder/', t('title'), t('intro')),
        ]}
      />
      <header className="space-y-2">
        <h1 className="font-display text-4xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-muted">{t('intro')}</p>
      </header>
      <MoleculeBuilder />
    </article>
  );
}
