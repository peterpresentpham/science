import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AntibodyClasses } from '@/components/antibody/AntibodyClasses';
import { AntibodyStructure } from '@/components/antibody/AntibodyStructure';
import { ClonalSelection } from '@/components/antibody/ClonalSelection';
import { VdjBuilder } from '@/components/antibody/VdjBuilder';
import { ImmunityFooter, OPENSTAX_IMMUNE } from '@/components/biology/ImmunityFooter';
import { Prediction } from '@/components/biology/Prediction';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  OPENSTAX_IMMUNE,
  {
    title:
      'OpenStax, Anatomy and Physiology 2e, 21.3: The Adaptive Immune Response: B-lymphocytes and Antibodies',
    href: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/21-3-the-adaptive-immune-response-b-lymphocytes-and-antibodies',
  },
  {
    title: 'RCSB PDB 1HZH: intact human IgG1 b12 (Saphire et al. 2001, Science 293:1155), CC0',
    href: 'https://www.rcsb.org/structure/1HZH',
  },
  {
    title: 'PDB-101 Molecule of the Month: Antibodies',
    href: 'https://pdb101.rcsb.org/motm/21',
  },
  {
    title: 'Wikipedia: Clonal selection',
    href: 'https://en.wikipedia.org/wiki/Clonal_selection',
  },
  {
    title: 'Wikipedia: V(D)J recombination',
    href: 'https://en.wikipedia.org/wiki/V(D)J_recombination',
  },
  {
    title: 'The Nobel Prize in Physiology or Medicine 1987: Susumu Tonegawa',
    href: 'https://www.nobelprize.org/prizes/medicine/1987/summary/',
  },
  { title: 'Wikipedia: Antibody', href: 'https://en.wikipedia.org/wiki/Antibody' },
];

const QUESTIONS = ['genes', 'selection'] as const;

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/immunity/antibodies'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'biology.antibody' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/biology/immunity/antibodies/',
    title: t('title'),
    description: m('antibodiesDescription'),
  });
}

/** Kháng thể: cấu trúc 3D, chọn lọc dòng, ghép gen V(D)J, năm lớp kháng thể. */
export default async function AntibodiesPage({
  params,
}: PageProps<'/[locale]/biology/immunity/antibodies'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('biology');
  const m = await getTranslations('meta');
  const section = (key: string) => (
    <div className="max-w-3xl space-y-1">
      <h2 className="font-display text-2xl font-semibold">{t(`antibody.${key}Title`)}</h2>
      <p className="text-muted">{t(`antibody.${key}Intro`)}</p>
    </div>
  );
  return (
    <article className="mx-auto max-w-6xl space-y-14">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('biology'), '/biology/'],
          [t('immunity.eyebrow'), '/biology/immunity/'],
          [t('antibody.title'), '/biology/immunity/antibodies/'],
        ])}
      />
      <JsonLd
        data={articleLd(
          locale,
          '/biology/immunity/antibodies/',
          t('antibody.title'),
          m('antibodiesDescription'),
          10
        )}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('immunity.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('antibody.title')}
        </h1>
        <p className="text-lg text-muted">{t('antibody.intro')}</p>
      </header>

      <section className="space-y-3">
        {section('structure')}
        <AntibodyStructure />
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">{t('antibody.predictTitle')}</h2>
        <div className="grid gap-3 lg:grid-cols-2">
          {QUESTIONS.map((q) => (
            <Prediction key={q} ns={`biology.antibody.q.${q}`} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        {section('clonal')}
        <ClonalSelection />
      </section>

      <section className="space-y-3">
        {section('vdj')}
        <VdjBuilder />
      </section>

      <section className="space-y-4">
        {section('classes')}
        <AntibodyClasses />
      </section>

      <ImmunityFooter sources={SOURCES} />
    </article>
  );
}
