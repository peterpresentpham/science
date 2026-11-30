import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AstroFooter, FactCards } from '@/components/astro/AstroFooter';
import { SignGallery } from '@/components/astro/SignPhotos';
import { SkyByDate } from '@/components/astro/SkyByDate';
import { WhyTwelve } from '@/components/astro/WhyTwelve';
import { Prediction } from '@/components/biology/Prediction';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { Link } from '@/i18n/navigation';
import { SKY_SOURCE } from '@/lib/astro';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title: 'Wikipedia: IAU designated constellations',
    href: 'https://en.wikipedia.org/wiki/IAU_designated_constellations',
  },
  { title: 'Wikipedia: Ecliptic', href: 'https://en.wikipedia.org/wiki/Ecliptic' },
  { title: 'Wikipedia: Zodiac', href: 'https://en.wikipedia.org/wiki/Zodiac' },
  {
    title: 'Wikipedia: Babylonian astronomy',
    href: 'https://en.wikipedia.org/wiki/Babylonian_astronomy',
  },
  { title: "Wikipedia: Urania's Mirror", href: 'https://en.wikipedia.org/wiki/Urania%27s_Mirror' },
  { title: 'Wikipedia: Zodiacal light', href: 'https://en.wikipedia.org/wiki/Zodiacal_light' },
  {
    title: 'JPL Solar System Dynamics: Approximate Positions of the Planets',
    href: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
  },
  { title: SKY_SOURCE.name, href: SKY_SOURCE.url },
];

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/astronomy/zodiac'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'astronomy.zodiac' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/astronomy/zodiac/',
    title: t('title'),
    description: m('zodiacDescription'),
  });
}

/** 12 cung hoàng đạo: đường đi của Mặt Trời qua các chòm, vì sao là 12. */
export default async function ZodiacPage({ params }: PageProps<'/[locale]/astronomy/zodiac'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('astronomy');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-6xl space-y-12">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('astronomy'), '/astronomy/'],
          [t('zodiac.title'), '/astronomy/zodiac/'],
        ])}
      />
      <JsonLd
        data={articleLd(locale, '/astronomy/zodiac/', t('zodiac.title'), m('zodiacDescription'), 7)}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('hub.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('zodiac.title')}
        </h1>
        <p className="text-lg text-muted">{t('zodiac.intro')}</p>
      </header>

      <div className="max-w-2xl">
        <Prediction ns="astronomy.zodiac.q.jan1" labels="astronomy.predict" />
      </div>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('zodiac.galleryTitle')}</h2>
          <p className="text-muted">{t('zodiac.galleryIntro')}</p>
        </div>
        <SignGallery />
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('zodiac.skyTitle')}</h2>
          <p className="text-muted">{t('zodiac.skyIntro')}</p>
        </div>
        <SkyByDate />
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('zodiac.whyTitle')}</h2>
          <p className="text-muted">{t('zodiac.whyIntro')}</p>
        </div>
        <WhyTwelve />
      </section>

      <FactCards ns="astronomy.zodiac" ids={['eclipse', 'golden', 'flat', 'light']} />

      <ul className="grid gap-4 md:grid-cols-2">
        {(
          [
            ['history', t('history.title'), t('zodiac.historyNext')],
            ['sky-today', t('sky.title'), t('zodiac.nextText')],
          ] as const
        ).map(([slug, title, text]) => (
          <li key={slug}>
            <Link
              href={`/astronomy/zodiac/${slug}`}
              className="glow-hover hud-frame group block h-full space-y-1 rounded-2xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <p className="hud-label text-accent">{t('zodiac.nextTitle')}</p>
              <p className="flex items-center gap-2 font-display text-xl font-semibold">
                {title}
                <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
              </p>
              <p className="text-muted">{text}</p>
            </Link>
          </li>
        ))}
      </ul>

      <AstroFooter sources={SOURCES} />
    </article>
  );
}
