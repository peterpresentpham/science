import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { LeafArt } from '@/components/plants/LeafArt';
import { PlantCards } from '@/components/plants/PlantCards';
import { breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { PhotoImg } from '@/components/ui/Photo';
import { Link } from '@/i18n/navigation';
import { getPhoto } from '@/lib/photos';
import { PLANT_BY_SLUG, PLANT_COLORS } from '@/lib/plants';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/plants'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'plants.hub' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/biology/plants/',
    title: t('title'),
    description: m('plantsDescription'),
  });
}

const ART = ['fittonia', 'purple-shamrock', 'marble-queen', 'peacock-begonia'];
const PHOTOS = ['echeveria', 'coleus', 'tradescantia-zebrina', 'polka-dot-plant'];

/** Chủ đề Cây: hai phần (sinh học của cây, chăm cây cảnh) và các cây mẫu. */
export default async function PlantsPage({ params }: PageProps<'/[locale]/biology/plants'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('plants');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-6xl space-y-12">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('biology'), '/biology/'],
          [t('hub.eyebrow'), '/biology/plants/'],
        ])}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('hub.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('hub.title')}
        </h1>
        <p className="text-lg text-muted">{t('hub.intro')}</p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        <Link
          href="/biology/plants/leaf-colors"
          className="glow-hover hud-frame group flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
        >
          <div
            aria-hidden
            className="flex h-36 items-end justify-center gap-3 rounded-2xl border border-border bg-bg p-4"
          >
            {ART.map((slug) => {
              const p = PLANT_BY_SLUG.get(slug)!;
              return (
                <LeafArt
                  key={slug}
                  id={`hub-${slug}`}
                  shape={p.shape}
                  pattern={p.pattern}
                  colors={PLANT_COLORS.get(slug)!}
                  className="h-full w-auto"
                />
              );
            })}
          </div>
          <p className="hud-label text-accent">A · {t('hub.partA')}</p>
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
            {t('leaf.title')}
            <ArrowRight className="size-5 transition group-hover:translate-x-1" aria-hidden />
          </h2>
          <p className="text-muted">{t('hub.partABlurb')}</p>
        </Link>
        <Link
          href="/biology/plants/photosynthesis"
          className="glow-hover hud-frame group flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
        >
          <p className="hud-label text-accent">A · {t('hub.partA')}</p>
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
            {t('photo.title')}
            <ArrowRight className="size-5 transition group-hover:translate-x-1" aria-hidden />
          </h2>
          <p className="text-muted">{t('hub.photoBlurb')}</p>
        </Link>
        <a
          href="#plants"
          className="glow-hover hud-frame flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
        >
          <div
            aria-hidden
            className="grid h-36 grid-cols-4 overflow-hidden rounded-2xl border border-border"
          >
            {PHOTOS.map((slug) => (
              <PhotoImg
                key={slug}
                photo={getPhoto('plants', slug)}
                alt=""
                sizes="10rem"
                className="h-36 w-full object-cover"
              />
            ))}
          </div>
          <p className="hud-label text-accent">B · {t('hub.partB')}</p>
          <h2 className="font-display text-2xl font-semibold">{t('hub.plantsTitle')}</h2>
          <p className="text-muted">{t('hub.partBBlurb')}</p>
        </a>
        <Link
          href="/biology/plants/care"
          className="glow-hover hud-frame group flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
        >
          <p className="hud-label text-accent">B · {t('hub.partB')}</p>
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
            {t('care.title')}
            <ArrowRight className="size-5 transition group-hover:translate-x-1" aria-hidden />
          </h2>
          <p className="text-muted">{t('hub.careBlurb')}</p>
        </Link>
        <Link
          href="/biology/plants/terrarium"
          className="glow-hover hud-frame group flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6 md:col-span-2"
        >
          <p className="hud-label text-accent">B · {t('hub.partB')}</p>
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
            {t('jar.title')}
            <ArrowRight className="size-5 transition group-hover:translate-x-1" aria-hidden />
          </h2>
          <p className="text-muted">{t('hub.jarBlurb')}</p>
        </Link>
      </section>

      <section id="plants" className="scroll-mt-24 space-y-4">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('hub.plantsTitle')}</h2>
          <p className="text-muted">{t('hub.plantsIntro')}</p>
        </div>
        <PlantCards />
        <p className="text-xs text-muted">{t('draft')}</p>
      </section>
    </article>
  );
}
