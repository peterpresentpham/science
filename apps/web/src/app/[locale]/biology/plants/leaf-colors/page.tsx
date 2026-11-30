import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Prediction } from '@/components/biology/Prediction';
import { LeafArt } from '@/components/plants/LeafArt';
import { LeafLab, PickPlant } from '@/components/plants/LeafLab';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { PhotoCredit, PhotoLink } from '@/components/ui/Photo';
import { getPhoto } from '@/lib/photos';
import { MECHANISMS, PLANT_COLORS, PLANTS } from '@/lib/plants';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title:
      'Sheue et al. (2012), Annals of Botany: natural foliar variegation without costs? Begonia',
    href: 'https://pubmed.ncbi.nlm.nih.gov/22362664/',
  },
  {
    title: 'HyperPhysics: Light absorption for photosynthesis',
    href: 'https://hyperphysics.gsu.edu/hbase/Biology/ligabs.html',
  },
  {
    title: 'University of Bristol, Molecule of the Month: Chlorophyll',
    href: 'https://www.chm.bris.ac.uk/motm/chlorophyll/chlorophyllh.htm',
  },
  {
    title:
      'Jacobs et al. (2016), Nature Plants: photonic multilayer chloroplasts in Begonia (University of Bristol news)',
    href: 'https://bristol.ac.uk/news/2016/october/begonia.html',
  },
  {
    title: 'Science News: Blue leaves help begonias harvest energy in low light',
    href: 'https://www.sciencenews.org/article/blue-leaves-help-begonias-harvest-energy-low-light',
  },
  {
    title:
      'Wyman, Sloan & Shirley (2013), JCGT: analytic approximations to the CIE colour-matching functions',
    href: 'https://jcgt.org/published/0002/02/01/',
  },
];

const QUESTIONS = ['red', 'white', 'blue'] as const;

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/plants/leaf-colors'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'plants.leaf' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/biology/plants/leaf-colors/',
    title: t('title'),
    description: m('leafColorsDescription'),
  });
}

/** Vì sao có lá không xanh: máy quang phổ lá, năm cơ chế tạo màu, câu hỏi đoán trước. */
export default async function LeafColorsPage({
  params,
}: PageProps<'/[locale]/biology/plants/leaf-colors'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as 'vi' | 'en';
  const t = await getTranslations('plants');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-6xl space-y-14">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('biology'), '/biology/'],
          [t('hub.eyebrow'), '/biology/plants/'],
          [t('leaf.title'), '/biology/plants/leaf-colors/'],
        ])}
      />
      <JsonLd
        data={articleLd(
          locale,
          '/biology/plants/leaf-colors/',
          t('leaf.title'),
          m('leafColorsDescription'),
          8
        )}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('leaf.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('leaf.title')}
        </h1>
        <p className="text-lg text-muted">{t('leaf.intro')}</p>
      </header>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('leaf.labTitle')}</h2>
          <p className="text-muted">{t('leaf.labIntro')}</p>
        </div>
        <LeafLab
          photos={Object.fromEntries(
            PLANTS.map((p) => {
              const photo = getPhoto('plants', p.slug);
              return [
                p.slug,
                <figure key={p.slug} className="space-y-1">
                  <PhotoLink
                    photo={photo}
                    alt={p.name[l]}
                    sizes="(min-width: 1024px) 28rem, 100vw"
                    className="aspect-[3/2] h-auto w-full object-cover"
                  />
                  <figcaption className="text-xs text-muted">
                    <span className="block text-fg">
                      {t('leaf.photoCaption')} {photo.note?.[l]}
                    </span>
                    <PhotoCredit photo={photo} />
                  </figcaption>
                </figure>,
              ];
            })
          )}
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">{t('leaf.predictTitle')}</h2>
        <div className="grid gap-3 lg:grid-cols-3">
          {QUESTIONS.map((q) => (
            <Prediction key={q} ns={`plants.leaf.q.${q}`} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('leaf.mechTitle')}</h2>
          <p className="text-muted">{t('leaf.mechIntro')}</p>
        </div>
        <ol className="grid gap-3 md:grid-cols-2">
          {MECHANISMS.map((mech, i) => (
            <li
              key={mech}
              className="hud-frame flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <p className="hud-label text-accent">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="font-display text-xl font-semibold">{t(`leaf.mech.${mech}.title`)}</h3>
              <p className="text-pretty">{t(`leaf.mech.${mech}.body`)}</p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-sm text-muted">{t('leaf.examples')}</span>
                {PLANTS.filter((p) => p.mechanisms.includes(mech)).map((p) => (
                  <PickPlant key={p.slug} slug={p.slug}>
                    <LeafArt
                      id={`mech-${mech}-${p.slug}`}
                      shape={p.shape}
                      pattern={p.pattern}
                      colors={PLANT_COLORS.get(p.slug)!}
                      className="h-6 w-auto"
                    />
                    {p.name[l]}
                  </PickPlant>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <footer className="space-y-3 border-t border-border pt-6 text-sm">
        <p className="max-w-3xl text-muted">{t('draft')}</p>
        <h2 className="font-medium">{t('sourcesTitle')}</h2>
        <ul className="space-y-1 text-muted">
          {SOURCES.map((s) => (
            <li key={s.href}>
              <a
                href={s.href}
                className="inline-flex items-center gap-1 hover:text-fg hover:underline"
                rel="noopener noreferrer"
                target="_blank"
              >
                {s.title}
                <ExternalLink className="size-3 shrink-0" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </article>
  );
}
