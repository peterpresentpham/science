import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { MiniEclipse } from '@/components/astro/MiniEclipse';
import { MiniGalaxy } from '@/components/astro/MiniGalaxy';
import { MiniSolar } from '@/components/astro/MiniSolar';
import { MiniZodiac } from '@/components/astro/MiniZodiac';
import { breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/astronomy'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'astronomy.hub' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/astronomy/',
    title: t('title'),
    description: m('astronomyDescription'),
  });
}

/** Trang gốc mảng Thiên văn: lối vào Hệ Mặt Trời, Dải Ngân Hà, nhật thực nguyệt thực và chủ đề 12 cung hoàng đạo. */
export default async function AstronomyHomePage({ params }: PageProps<'/[locale]/astronomy'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('astronomy');
  const m = await getTranslations('meta');
  const cards = [
    { href: '/astronomy/solar-system', title: t('solar.title'), blurb: t('hub.solarBlurb') },
    { href: '/astronomy/milky-way', title: t('galaxy.title'), blurb: t('hub.galaxyBlurb') },
    { href: '/astronomy/eclipses', title: t('eclipse.title'), blurb: t('hub.eclipseBlurb') },
    { href: '/astronomy/zodiac', title: t('zodiac.title'), blurb: t('hub.zodiacBlurb') },
    {
      href: '/astronomy/zodiac/history',
      title: t('history.title'),
      blurb: t('hub.historyBlurb'),
    },
    { href: '/astronomy/zodiac/sky-today', title: t('sky.title'), blurb: t('hub.skyBlurb') },
    {
      href: '/astronomy/zodiac/astrology-tests',
      title: t('tests.title'),
      blurb: t('hub.testsBlurb'),
    },
  ] as const;
  return (
    <article className="mx-auto max-w-5xl space-y-10">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('astronomy'), '/astronomy/'],
        ])}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('hub.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          {t('hub.title')}
        </h1>
        <p className="text-lg text-muted">{t('hub.intro')}</p>
      </header>
      <ul className="grid gap-4 md:grid-cols-2">
        {cards.map((c, i) => (
          <li key={c.href}>
            <Link
              href={c.href}
              className="glow-hover hud-frame group flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {i === 0 && <MiniSolar />}
              {i === 1 && <MiniGalaxy />}
              {i === 2 && <MiniEclipse />}
              {i === 3 && <MiniZodiac />}
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
                {c.title}
                <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
              </h2>
              <p className="text-muted">{c.blurb}</p>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
