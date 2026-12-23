import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AstroFooter } from '@/components/astro/AstroFooter';
import { GalaxyMap } from '@/components/galaxy/GalaxyMap';
import { breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { PhotoFigure } from '@/components/ui/Photo';
import type { GalaxyPlaceId } from '@/lib/galaxy';
import { PHOTOS, photoUrl } from '@/lib/photos';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title: 'NASA/JPL-Caltech/ESO/R. Hurt: Artist’s impression of the Milky Way (CC BY 4.0)',
    href: 'https://www.eso.org/public/images/eso1339g/',
  },
  {
    title: 'GRAVITY Collaboration (2019), A&A 625: a geometric distance to the Galactic centre',
    href: 'https://doi.org/10.1051/0004-6361/201935656',
  },
  {
    title: 'Harris (1996, 2010 edition): Catalog of Parameters for Milky Way Globular Clusters',
    href: 'https://physics.mcmaster.ca/~harris/mwgc.dat',
  },
  {
    title: 'HYG Star Database v4.1 (CC BY-SA 4.0)',
    href: 'https://github.com/astronexus/HYG-Database',
  },
  { title: 'SIMBAD Astronomical Database', href: 'https://simbad.cds.unistra.fr/simbad/' },
];

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/astronomy/milky-way'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'astronomy.galaxy' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/astronomy/milky-way/',
    title: t('title'),
    description: m('milkyWayDescription'),
  });
}

/** Dải Ngân Hà: mô hình 3D có đánh dấu các thiên thể và cấu trúc nổi bật. */
export default async function MilkyWayPage({ params }: PageProps<'/[locale]/astronomy/milky-way'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('astronomy');
  const m = await getTranslations('meta');
  const list = PHOTOS.galaxy.map((p) => ({ id: p.id as GalaxyPlaceId, p }));
  return (
    <article className="space-y-6">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('astronomy'), '/astronomy/'],
          [t('galaxy.title'), '/astronomy/milky-way/'],
        ])}
      />
      <header className="max-w-3xl space-y-2">
        <p className="hud-label text-accent">{t('hub.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance">
          {t('galaxy.title')}
        </h1>
        <p className="text-muted">{t('galaxy.intro')}</p>
      </header>
      <GalaxyMap
        photos={Object.fromEntries(
          list.map(({ id, p }) => [
            id,
            { small: photoUrl(p, 'small'), large: photoUrl(p, 'large'), w: p.w, h: p.h },
          ])
        )}
        figures={Object.fromEntries(
          list.map(({ id, p }) => [
            id,
            <PhotoFigure
              key={id}
              photo={p}
              locale={locale === 'vi' ? 'vi' : 'en'}
              alt={t(`galaxy.place.${id}.name`)}
              sizes="(min-width: 1024px) 18rem, 100vw"
              className="[&_img]:max-h-56 [&_img]:w-full [&_img]:object-cover"
            />,
          ])
        )}
      />
      <section className="max-w-4xl space-y-2 text-sm text-muted">
        <h2 className="font-display text-lg font-semibold text-fg">{t('galaxy.honestTitle')}</h2>
        <ul className="list-disc space-y-1 pl-5">
          {(['shape', 'places', 'stars', 'photos'] as const).map((k) => (
            <li key={k}>{t(`galaxy.honest.${k}`)}</li>
          ))}
        </ul>
      </section>
      <AstroFooter sources={SOURCES} />
    </article>
  );
}
