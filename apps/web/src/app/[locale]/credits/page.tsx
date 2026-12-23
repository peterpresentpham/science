import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { ElementPhoto } from '@/components/ui/ElementPhoto';
import { Link } from '@/i18n/navigation';
import { ARTIFACT_IDS, SIGN_PHOTOS } from '@/lib/artifacts';
import { CELL_BY_SLUG, cellHref } from '@/lib/bio';
import { BY_CID, compoundName } from '@/lib/compounds';
import { readElement } from '@/lib/element-data.server';
import { ELEMENTS } from '@/lib/elements';
import type { GalaxyPlaceId } from '@/lib/galaxy';
import { getPhoto, type Photo, PHOTOS } from '@/lib/photos';
import { PARTICLE_BY_SLUG, particleHref } from '@/lib/physics';
import { plantAnchor, PLANTS } from '@/lib/plants';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/credits'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'credits' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/credits/',
    title: t('title'),
    description: m('creditsDescription'),
  });
}

const LIBS = [
  ['RDKit.js', 'https://github.com/rdkit/rdkit-js', 'BSD-3-Clause'],
  ['three.js', 'https://threejs.org/', 'MIT'],
  ['Next.js', 'https://nextjs.org/', 'MIT'],
  ['React', 'https://react.dev/', 'MIT'],
  ['next-intl', 'https://next-intl.dev/', 'MIT'],
  ['next-themes', 'https://github.com/pacocoursey/next-themes', 'MIT'],
  ['Tailwind CSS', 'https://tailwindcss.com/', 'MIT'],
  ['Radix UI', 'https://www.radix-ui.com/', 'MIT'],
  ['dnd kit', 'https://dndkit.com/', 'MIT'],
  ['Dexie.js', 'https://dexie.org/', 'Apache-2.0'],
  ['ts-fsrs', 'https://github.com/open-spaced-repetition/ts-fsrs', 'MIT'],
  ['Zod', 'https://zod.dev/', 'MIT'],
  ['Lucide', 'https://lucide.dev/', 'ISC'],
] as const;

function PhotoRow({ photo, href, name }: { photo: Photo; href: string; name: string }) {
  return (
    <li className="flex flex-wrap items-baseline gap-x-3 px-3 py-2">
      <Link href={href} className="min-w-0 flex-1 basis-60 hover:underline">
        {name}
      </Link>
      <a
        href={photo.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="min-w-0 [overflow-wrap:anywhere] text-muted hover:underline"
      >
        {photo.author}
      </a>
      {photo.licenseUrl ? (
        <a
          href={photo.licenseUrl}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 font-mono text-xs hover:underline"
        >
          {photo.license}
        </a>
      ) : (
        <span className="shrink-0 font-mono text-xs">{photo.license}</span>
      )}
    </li>
  );
}

/** Ghi công ảnh (yêu cầu của giấy phép CC BY / CC BY-SA) và nguồn dữ liệu. */
export default async function CreditsPage({ params }: PageProps<'/[locale]/credits'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('credits');
  const a = await getTranslations('astronomy');
  const h = await getTranslations('astronomy.history.photos');
  const full = await Promise.all(ELEMENTS.map((e) => readElement(e.slug)));
  const withPhoto = full.filter((e) => e.photoCredit);
  const without = full.filter((e) => !e.photoCredit);
  const withGallery = full.filter((e) => e.gallery.length > 0);
  const l = locale === 'vi' ? 'vi' : 'en';
  const others = [
    {
      key: 'cells' as const,
      rows: PHOTOS.cells.map((photo) => ({
        photo,
        href: cellHref(photo.id),
        name: CELL_BY_SLUG.get(photo.id)!.name[l],
      })),
    },
    {
      key: 'particles' as const,
      rows: PHOTOS.particles.map((photo) => ({
        photo,
        href: particleHref(photo.id),
        name: PARTICLE_BY_SLUG.get(photo.id)!.name[l],
      })),
    },
    {
      key: 'compounds' as const,
      rows: PHOTOS.compounds.map((photo) => ({
        photo,
        href: `/chemistry/compound/${photo.id}`,
        name: compoundName(BY_CID.get(Number(photo.id))!, l),
      })),
    },
    {
      key: 'galaxy' as const,
      rows: PHOTOS.galaxy.map((photo) => ({
        photo,
        href: `/astronomy/milky-way?object=${photo.id}`,
        name: a(`galaxy.place.${photo.id as GalaxyPlaceId}.name`),
      })),
    },
  ];
  const name = (e: (typeof full)[number]) => (locale === 'vi' ? e.name.vi : e.name.en);

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2">
        <h1 className="font-display text-4xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-muted">{t('intro')}</p>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold">{t('photos')}</h2>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface shadow-card">
          {withPhoto.map((e) => {
            const c = e.photoCredit!;
            return (
              <li key={e.z} className="flex items-center gap-3 px-3 py-2 text-sm">
                <ElementPhoto
                  el={e}
                  alt=""
                  sizes="2.5rem"
                  square="mini"
                  className="size-10 shrink-0 rounded-lg"
                />
                <Link
                  href={`/chemistry/element/${e.slug}`}
                  className="w-32 shrink-0 font-medium hover:underline"
                >
                  {e.z}. {name(e)}
                </Link>
                <span
                  className="min-w-0 flex-1 [overflow-wrap:anywhere] text-muted"
                  title={c.title}
                >
                  <a
                    href={c.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                  >
                    {c.author}
                  </a>
                </span>
                {c.licenseUrl ? (
                  <a
                    href={c.licenseUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 font-mono text-xs hover:underline"
                  >
                    {c.license}
                  </a>
                ) : (
                  <span className="shrink-0 font-mono text-xs">{c.license}</span>
                )}
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-muted">
          {t('noPhoto')} {without.map((e) => e.symbol).join(', ')}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold">{t('gallery')}</h2>
        <p className="text-sm text-muted">{t('galleryIntro')}</p>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface text-sm shadow-card">
          {withGallery.flatMap((e) =>
            e.gallery.map((g, i) => (
              <li key={`${e.z}-${i}`} className="flex flex-wrap items-baseline gap-x-3 px-3 py-2">
                <Link
                  href={`/chemistry/element/${e.slug}`}
                  className="w-32 shrink-0 font-medium hover:underline"
                >
                  {e.z}. {name(e)}
                </Link>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere] text-muted">
                  <a
                    href={g.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                  >
                    {g.author}
                  </a>
                </span>
                {g.licenseUrl ? (
                  <a
                    href={g.licenseUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 font-mono text-xs hover:underline"
                  >
                    {g.license}
                  </a>
                ) : (
                  <span className="shrink-0 font-mono text-xs">{g.license}</span>
                )}
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold">{t('artifacts')}</h2>
        <p className="text-sm text-muted">{t('artifactsIntro')}</p>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface text-sm shadow-card">
          {ARTIFACT_IDS.map((id) => (
            <PhotoRow
              key={id}
              photo={getPhoto('artifacts', id)}
              href="/astronomy/zodiac/history"
              name={h(id)}
            />
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold">{t('signs')}</h2>
        <p className="text-sm text-muted">{t('signsIntro')}</p>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface text-sm shadow-card">
          {SIGN_PHOTOS.flatMap(({ sign, card, sky }) =>
            [card, sky].map((p) => (
              <PhotoRow
                key={p.id}
                photo={p}
                href={`/astronomy/zodiac/history#sign-${sign}`}
                name={a(p === card ? 'history.cardAlt' : 'history.skyAlt', {
                  name: a(`sign.${sign}`),
                })}
              />
            ))
          )}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold">{t('plants')}</h2>
        <p className="text-sm text-muted">{t('plantsIntro')}</p>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface text-sm shadow-card">
          {PLANTS.map((p) => (
            <PhotoRow
              key={p.slug}
              photo={getPhoto('plants', p.slug)}
              href={`/biology/plants#${plantAnchor(p.slug)}`}
              name={locale === 'vi' ? p.name.vi : p.name.en}
            />
          ))}
        </ul>
      </section>

      {others.map(({ key, rows }) => (
        <section key={key} className="space-y-3">
          <h2 className="font-display text-xl font-semibold">{t(key)}</h2>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-surface text-sm shadow-card">
            {rows.map((r) => (
              <PhotoRow key={r.photo.id} {...r} />
            ))}
          </ul>
        </section>
      ))}

      <section className="space-y-2 text-sm">
        <h2 className="font-display text-xl font-semibold">{t('data')}</h2>
        <ul className="list-disc space-y-1 pl-5 text-muted">
          <li>
            <a href="https://pubchem.ncbi.nlm.nih.gov/periodic-table/" className="hover:underline">
              PubChem Periodic Table
            </a>{' '}
            (NIH, public domain)
          </li>
          <li>
            <a
              href="https://github.com/Bowserinator/Periodic-Table-JSON"
              className="hover:underline"
            >
              Bowserinator/Periodic-Table-JSON
            </a>{' '}
            (CC BY-SA 3.0)
          </li>
          <li>
            <a href="https://images-of-elements.com/" className="hover:underline">
              Chemical Elements – A Virtual Museum (images-of-elements.com)
            </a>{' '}
            (CC BY 3.0)
          </li>
          <li>
            <a href="https://pubchem.ncbi.nlm.nih.gov/" className="hover:underline">
              PubChem
            </a>{' '}
            (NIH, public domain): cấu trúc 2D/3D và thuộc tính hợp chất
          </li>
          <li>
            Kramida, A., Ralchenko, Yu., Reader, J. and NIST ASD Team,{' '}
            <a href="https://physics.nist.gov/asd" className="hover:underline">
              NIST Atomic Spectra Database
            </a>{' '}
            (NIST, public domain): vạch phổ phát xạ
          </li>
          <li>
            <a href="https://pdg.lbl.gov/" className="hover:underline">
              Particle Data Group
            </a>{' '}
            (CC BY 4.0): {t('pdg')}
          </li>
          <li>
            <a href="https://www.rcsb.org/structure/1HZH" className="hover:underline">
              RCSB Protein Data Bank, 1HZH
            </a>{' '}
            (Saphire et al. 2001, CC0): {t('pdb')}
          </li>
          <li>
            <a
              href="https://openstax.org/details/books/anatomy-and-physiology-2e"
              className="hover:underline"
            >
              OpenStax, Anatomy and Physiology 2e
            </a>{' '}
            (CC BY 4.0): {t('openstax')}
          </li>
          <li>
            <a
              href="https://github.com/ofrohn/d3-celestial/tree/7e720a3de062059d4c5400a379146a601d9010e0/data"
              className="hover:underline"
            >
              d3-celestial (Olaf Frohn)
            </a>{' '}
            (BSD-3-Clause): {t('sky')}
          </li>
          <li>
            <a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html" className="hover:underline">
              JPL Solar System Dynamics
            </a>{' '}
            (NASA, public domain): {t('jpl')}
          </li>
          <li>
            <a href="https://www.solarsystemscope.com/textures/" className="hover:underline">
              Solar System Scope
            </a>{' '}
            (
            <a href="https://creativecommons.org/licenses/by/4.0/" className="hover:underline">
              CC BY 4.0
            </a>
            ): {t('planets')}
          </li>
          <li>
            <a href="https://github.com/nasa/NASA-3D-Resources" className="hover:underline">
              NASA 3D Resources
            </a>{' '}
            (NASA, public domain): {t('moons')}
          </li>
          <li>
            <a href="https://www.eso.org/public/images/eso1339g/" className="hover:underline">
              NASA/JPL-Caltech/ESO/R. Hurt
            </a>{' '}
            (
            <a href="https://creativecommons.org/licenses/by/4.0/" className="hover:underline">
              CC BY 4.0
            </a>
            ): {t('milkyWay')}
          </li>
          <li>
            <a href="https://github.com/astronexus/HYG-Database" className="hover:underline">
              HYG Star Database (David Nash)
            </a>{' '}
            (
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="hover:underline">
              CC BY-SA 4.0
            </a>
            ): {t('hyg')}
          </li>
          <li>
            <a href="https://physics.mcmaster.ca/~harris/mwgc.dat" className="hover:underline">
              Harris (1996, 2010): Milky Way Globular Clusters
            </a>{' '}
            (AJ 112, 1487): {t('harris')}
          </li>
          <li>
            <a href="https://commons.wikimedia.org/" className="hover:underline">
              {t('wiki')}
            </a>
          </li>
          <li>
            <a href="https://3dmol.org/" className="hover:underline">
              3Dmol.js
            </a>{' '}
            (BSD-3-Clause): trình xem phân tử 3D
          </li>
          <li>
            <a href="https://github.com/bettergui/BeVietnamPro" className="hover:underline">
              Be Vietnam Pro
            </a>{' '}
            (SIL OFL 1.1): font chữ trong ảnh chia sẻ
          </li>
        </ul>
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="font-display text-xl font-semibold">{t('libs')}</h2>
        <p className="text-muted">{t('libsIntro')}</p>
        <ul className="grid gap-x-6 gap-y-1 text-muted sm:grid-cols-2">
          {LIBS.map(([name, url, license]) => (
            <li key={name}>
              <a href={url} className="hover:underline">
                {name}
              </a>{' '}
              ({license})
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
