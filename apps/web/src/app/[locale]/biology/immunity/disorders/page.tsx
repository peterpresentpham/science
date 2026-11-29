import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AllergySteps } from '@/components/biology/AllergySteps';
import { HivCourse } from '@/components/biology/HivCourse';
import { ImmuneMatrix } from '@/components/biology/ImmuneMatrix';
import { ImmunityFooter, OPENSTAX_IMMUNE } from '@/components/biology/ImmunityFooter';
import { Prediction } from '@/components/biology/Prediction';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { Link } from '@/i18n/navigation';
import { CELL_BY_SLUG, cellHref, DISORDERS } from '@/lib/bio';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  OPENSTAX_IMMUNE,
  { title: 'Wikipedia: Allergy', href: 'https://en.wikipedia.org/wiki/Allergy' },
  {
    title: 'Wikipedia: Autoimmune disease',
    href: 'https://en.wikipedia.org/wiki/Autoimmune_disease',
  },
  { title: 'Wikipedia: Immunodeficiency', href: 'https://en.wikipedia.org/wiki/Immunodeficiency' },
  {
    title: 'WHO: HIV and AIDS (fact sheet)',
    href: 'https://www.who.int/news-room/fact-sheets/detail/hiv-aids',
  },
  {
    title: 'Pantaleo, Graziosi & Fauci (1993), NEJM: The immunopathogenesis of HIV infection',
    href: 'https://doi.org/10.1056/NEJM199302043280508',
  },
  {
    title: 'WHO: Sepsis (fact sheet)',
    href: 'https://www.who.int/news-room/fact-sheets/detail/sepsis',
  },
];

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/immunity/disorders'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'biology.disorders' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/biology/immunity/disorders/',
    title: t('title'),
    description: m('disordersDescription'),
  });
}

/** Khi hệ miễn dịch trục trặc: bảng nhắm vào gì × mạnh cỡ nào, ba bước của dị ứng, HIV và CD4. */
export default async function DisordersPage({
  params,
}: PageProps<'/[locale]/biology/immunity/disorders'>) {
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
          [t('disorders.title'), '/biology/immunity/disorders/'],
        ])}
      />
      <JsonLd
        data={articleLd(
          locale,
          '/biology/immunity/disorders/',
          t('disorders.title'),
          m('disordersDescription'),
          8
        )}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('immunity.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('disorders.title')}
        </h1>
        <p className="text-lg text-muted">{t('disorders.intro')}</p>
      </header>

      <div className="max-w-2xl">
        <Prediction ns="biology.disorders.q.allergy" />
      </div>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('disorders.matrixTitle')}</h2>
          <p className="text-muted">{t('disorders.matrixIntro')}</p>
        </div>
        <ImmuneMatrix />
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('disorders.allergyTitle')}</h2>
          <p className="text-muted">{t('disorders.allergyIntro')}</p>
        </div>
        <AllergySteps />
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('disorders.hivTitle')}</h2>
          <p className="text-muted">{t('disorders.hivIntro')}</p>
        </div>
        <HivCourse />
      </section>

      <section className="space-y-4">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('disorders.familiesTitle')}</h2>
          <p className="text-muted">{t('disorders.familiesIntro')}</p>
        </div>
        <ul className="grid gap-3 md:grid-cols-2">
          {DISORDERS.map((d) => (
            <li
              key={d.id}
              id={`disorder-${d.id}`}
              className="scroll-mt-24 space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-card target:border-accent target:ring-2 target:ring-ring"
            >
              <h3 className="font-display text-xl font-semibold">{t(`disorders.${d.id}.title`)}</h3>
              <p>{t(`disorders.${d.id}.what`)}</p>
              <div className="space-y-1">
                <p className="hud-label text-muted">{t('disorders.examplesTitle')}</p>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {d.examples.map((e) => (
                    <li key={e}>{t(`disorders.${d.id}.examples.${e}`)}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1">
                <p className="hud-label text-muted">{t('disorders.treatTitle')}</p>
                <p className="text-sm">{t(`disorders.${d.id}.treat`)}</p>
              </div>
              <ul className="flex flex-wrap gap-1.5" aria-label={t('disorders.cellsInvolved')}>
                {d.cells.map((slug) => (
                  <li key={slug}>
                    <Link
                      href={cellHref(slug)}
                      className="inline-block rounded-full border border-border px-2.5 py-0.5 text-xs outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {CELL_BY_SLUG.get(slug)?.name[locale as 'vi' | 'en'] ?? slug}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <ImmunityFooter sources={SOURCES} />
    </article>
  );
}
