import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AstroFooter, FactCards } from '@/components/astro/AstroFooter';
import { BirthdayCheck } from '@/components/astro/BirthdayCheck';
import { DaysChart } from '@/components/astro/DaysChart';
import { PrecessionExplorer } from '@/components/astro/PrecessionExplorer';
import { Prediction } from '@/components/biology/Prediction';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { Link } from '@/i18n/navigation';
import { SKY_SOURCE } from '@/lib/astro';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  { title: 'Wikipedia: Axial precession', href: 'https://en.wikipedia.org/wiki/Axial_precession' },
  { title: 'Wikipedia: Pole star', href: 'https://en.wikipedia.org/wiki/Pole_star' },
  { title: 'Wikipedia: Hipparchus', href: 'https://en.wikipedia.org/wiki/Hipparchus' },
  { title: 'Wikipedia: Ophiuchus', href: 'https://en.wikipedia.org/wiki/Ophiuchus' },
  { title: 'Wikipedia: Ayanamsa', href: 'https://en.wikipedia.org/wiki/Ayanamsa' },
  {
    title: 'NASA Space Place: Constellations and the zodiac',
    href: 'https://spaceplace.nasa.gov/starfinder2/en/',
  },
  {
    title:
      'Laskar (1986), A&A 157, 59: Secular terms of classical planetary theories using the results of general relativity',
    href: 'https://ui.adsabs.harvard.edu/abs/1986A&A...157...59L',
  },
  { title: SKY_SOURCE.name, href: SKY_SOURCE.url },
];

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/astronomy/zodiac/sky-today'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'astronomy.sky' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/astronomy/zodiac/sky-today/',
    title: t('title'),
    description: m('zodiacSkyDescription'),
  });
}

/** Bầu trời đã đổi: tuế sai, sao Bắc Cực, ngày sinh theo ba cách chia, số ngày ở mỗi chòm. */
export default async function SkyTodayPage({
  params,
}: PageProps<'/[locale]/astronomy/zodiac/sky-today'>) {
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
          [t('sky.title'), '/astronomy/zodiac/sky-today/'],
        ])}
      />
      <JsonLd
        data={articleLd(
          locale,
          '/astronomy/zodiac/sky-today/',
          t('sky.title'),
          m('zodiacSkyDescription'),
          7
        )}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('hub.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('sky.title')}
        </h1>
        <p className="text-lg text-muted">{t('sky.intro')}</p>
      </header>

      <div className="max-w-2xl">
        <Prediction ns="astronomy.sky.q.equinox" labels="astronomy.predict" />
      </div>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('sky.precessionTitle')}</h2>
          <p className="text-muted">{t('sky.precessionIntro')}</p>
        </div>
        <PrecessionExplorer />
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('sky.birthdayTitle')}</h2>
          <p className="text-muted">{t('sky.birthdayIntro')}</p>
        </div>
        <BirthdayCheck />
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('sky.daysTitle')}</h2>
          <p className="text-muted">{t('sky.daysIntro')}</p>
        </div>
        <DaysChart />
      </section>

      <FactCards ns="astronomy.sky" ids={['ophiuchus', 'hipparchus', 'thuban', 'seasons']} />

      <Link
        href="/astronomy/zodiac/astrology-tests"
        className="glow-hover hud-frame group block max-w-3xl space-y-1 rounded-2xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <p className="hud-label text-accent">{t('zodiac.nextTitle')}</p>
        <p className="flex items-center gap-2 font-display text-xl font-semibold">
          {t('tests.title')}
          <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
        </p>
        <p className="text-muted">{t('sky.nextText')}</p>
      </Link>

      <AstroFooter sources={SOURCES} />
    </article>
  );
}
