import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { CellExplorer } from '@/components/biology/CellExplorer';
import { ImmunityFooter, OPENSTAX_IMMUNE } from '@/components/biology/ImmunityFooter';
import { breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { PhotoFigure } from '@/components/ui/Photo';
import { CELL_BY_SLUG } from '@/lib/bio';
import { PHOTOS } from '@/lib/photos';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  OPENSTAX_IMMUNE,
  {
    title: 'OpenStax, Anatomy and Physiology 2e, 18.2: Production of the Formed Elements',
    href: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/18-2-production-of-the-formed-elements',
  },
  { title: 'Wikipedia: Haematopoiesis', href: 'https://en.wikipedia.org/wiki/Haematopoiesis' },
  { title: 'Wikipedia: White blood cell', href: 'https://en.wikipedia.org/wiki/White_blood_cell' },
];

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/immunity/cells'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'biology.cells' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/biology/immunity/cells/',
    title: t('title'),
    description: m('immuneCellsDescription'),
  });
}

/** Bảng tế bào miễn dịch: cây biệt hoá và thẻ từng tế bào. */
export default async function ImmuneCellsPage({
  params,
}: PageProps<'/[locale]/biology/immunity/cells'>) {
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
          [t('cells.title'), '/biology/immunity/cells/'],
        ])}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('immunity.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('cells.title')}
        </h1>
        <p className="text-lg text-muted">{t('cells.intro')}</p>
      </header>
      <CellExplorer
        photos={Object.fromEntries(
          PHOTOS.cells.map((photo) => [
            photo.id,
            <PhotoFigure
              key={photo.id}
              photo={photo}
              locale={locale as 'vi' | 'en'}
              alt={CELL_BY_SLUG.get(photo.id)!.name[locale as 'vi' | 'en']}
              sizes="(min-width: 1024px) 22rem, (min-width: 640px) 50vw, 100vw"
              className="aspect-[3/2] h-auto w-full object-cover"
            />,
          ])
        )}
      />
      <ImmunityFooter sources={SOURCES} />
    </article>
  );
}
