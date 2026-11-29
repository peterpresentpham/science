import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { ImmunityFooter, OPENSTAX_IMMUNE } from '@/components/biology/ImmunityFooter';
import { MemoryLab } from '@/components/biology/MemoryLab';
import { Prediction } from '@/components/biology/Prediction';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  OPENSTAX_IMMUNE,
  {
    title: 'OpenStax, Anatomy and Physiology 2e, 21.5: The Immune Response against Pathogens',
    href: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/21-5-the-immune-response-against-pathogens',
  },
  {
    title: 'U.S. HHS (vaccines.gov): Vaccine Types',
    href: 'https://www.hhs.gov/immunization/basics/types/index.html',
  },
  {
    title: 'WHO: How do vaccines work?',
    href: 'https://www.who.int/news-room/feature-stories/detail/how-do-vaccines-work',
  },
  {
    title:
      'Amanna, Carlson & Slifka (2007), NEJM: Duration of humoral immunity to common viral and vaccine antigens',
    href: 'https://www.nejm.org/doi/full/10.1056/NEJMoa066092',
  },
];

const VACCINES = ['inactivated', 'live', 'subunit', 'toxoid', 'mrna', 'vector'] as const;
const QUESTIONS = ['second', 'fade'] as const;

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/immunity/memory'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'biology.memory' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/biology/immunity/memory/',
    title: t('title'),
    description: m('memoryDescription'),
  });
}

/** Trí nhớ miễn dịch: lần 1 và lần 2, vì sao vaccine có tác dụng, các loại vaccine. */
export default async function MemoryPage({
  params,
}: PageProps<'/[locale]/biology/immunity/memory'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('biology');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-6xl space-y-14">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('biology'), '/biology/'],
          [t('immunity.eyebrow'), '/biology/immunity/'],
          [t('memory.title'), '/biology/immunity/memory/'],
        ])}
      />
      <JsonLd
        data={articleLd(
          locale,
          '/biology/immunity/memory/',
          t('memory.title'),
          m('memoryDescription'),
          8
        )}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('immunity.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('memory.title')}
        </h1>
        <p className="text-lg text-muted">{t('memory.intro')}</p>
      </header>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">{t('memory.predictTitle')}</h2>
        <div className="grid gap-3 lg:grid-cols-2">
          {QUESTIONS.map((q) => (
            <Prediction key={q} ns={`biology.memory.q.${q}`} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('memory.labTitle')}</h2>
          <p className="text-muted">{t('memory.labIntro')}</p>
        </div>
        <MemoryLab />
      </section>

      <section className="space-y-4">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('vaccine.title')}</h2>
          <p className="text-muted">{t('vaccine.intro')}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {VACCINES.map((v) => (
            <li
              key={v}
              className="hud-frame flex flex-col gap-2 rounded-2xl border border-border bg-surface p-4 shadow-card"
            >
              <h3 className="font-display text-lg font-semibold">{t(`vaccine.${v}.name`)}</h3>
              <dl className="space-y-1.5 text-sm">
                <div>
                  <dt className="hud-label text-muted">{t('vaccine.inside')}</dt>
                  <dd>{t(`vaccine.${v}.inside`)}</dd>
                </div>
                <div>
                  <dt className="hud-label text-muted">{t('vaccine.teaches')}</dt>
                  <dd>{t(`vaccine.${v}.teaches`)}</dd>
                </div>
                <div>
                  <dt className="hud-label text-muted">{t('vaccine.examples')}</dt>
                  <dd>{t(`vaccine.${v}.examples`)}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
        <p className="max-w-3xl text-sm text-muted">{t('vaccine.note')}</p>
      </section>

      <ImmunityFooter sources={SOURCES} />
    </article>
  );
}
