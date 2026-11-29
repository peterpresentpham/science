import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { BloodTypes } from '@/components/biology/BloodTypes';
import { ImmunityFooter } from '@/components/biology/ImmunityFooter';
import { Prediction } from '@/components/biology/Prediction';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title: 'OpenStax, Anatomy and Physiology 2e, 18.6: Blood Typing',
    href: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/18-6-blood-typing',
  },
  {
    title: 'Wikipedia: Blood type',
    href: 'https://en.wikipedia.org/wiki/Blood_type',
  },
  {
    title: 'Wikipedia: Rh blood group system',
    href: 'https://en.wikipedia.org/wiki/Rh_blood_group_system',
  },
  {
    title: 'The Nobel Prize in Physiology or Medicine 1930: Karl Landsteiner',
    href: 'https://www.nobelprize.org/prizes/medicine/1930/summary/',
  },
];

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/immunity/blood-types'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'biology.blood' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/biology/immunity/blood-types/',
    title: t('title'),
    description: m('bloodTypesDescription'),
  });
}

/** Nhóm máu ABO và Rh: kháng nguyên trên hồng cầu, kháng thể trong huyết tương, tương hợp khi truyền máu. */
export default async function BloodTypesPage({
  params,
}: PageProps<'/[locale]/biology/immunity/blood-types'>) {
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
          [t('blood.title'), '/biology/immunity/blood-types/'],
        ])}
      />
      <JsonLd
        data={articleLd(
          locale,
          '/biology/immunity/blood-types/',
          t('blood.title'),
          m('bloodTypesDescription'),
          6
        )}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('immunity.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('blood.title')}
        </h1>
        <p className="text-lg text-muted">{t('blood.intro')}</p>
      </header>

      <div className="max-w-2xl">
        <Prediction ns="biology.blood.q.universal" />
      </div>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('blood.labTitle')}</h2>
          <p className="text-muted">{t('blood.labIntro')}</p>
        </div>
        <BloodTypes />
      </section>

      <section className="max-w-3xl space-y-2">
        <h2 className="font-display text-2xl font-semibold">{t('blood.moreTitle')}</h2>
        <p>{t('blood.more1')}</p>
        <p>{t('blood.more2')}</p>
      </section>

      <ImmunityFooter sources={SOURCES} />
    </article>
  );
}
