import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AstroFooter } from '@/components/astro/AstroFooter';
import { breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { SolarSystem } from '@/components/solar/SolarSystem';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title: 'NASA: Planetary Fact Sheet',
    href: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
  },
  {
    title: 'JPL: Approximate Positions of the Planets',
    href: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
  },
  {
    title:
      'Archinal et al. (2018), IAU WGCCRE 2015: Cartographic Coordinates and Rotational Elements',
    href: 'https://doi.org/10.1007/s10569-017-9805-5',
  },
  {
    title: 'Irwin et al. (2024), MNRAS 527: the colours of Uranus and Neptune',
    href: 'https://doi.org/10.1093/mnras/stad3761',
  },
  {
    title: 'Solar System Scope: Solar Textures (CC BY 4.0)',
    href: 'https://www.solarsystemscope.com/textures/',
  },
  {
    title: 'NASA 3D Resources',
    href: 'https://github.com/nasa/NASA-3D-Resources',
  },
];

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/astronomy/solar-system'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'astronomy.solar' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/astronomy/solar-system/',
    title: t('title'),
    description: m('solarSystemDescription'),
  });
}

/** Hệ Mặt Trời: mô hình 3D chuyển động, bay tới từng thiên thể. */
export default async function SolarSystemPage({
  params,
}: PageProps<'/[locale]/astronomy/solar-system'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('astronomy');
  const m = await getTranslations('meta');
  return (
    <article className="space-y-6">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('astronomy'), '/astronomy/'],
          [t('solar.title'), '/astronomy/solar-system/'],
        ])}
      />
      <header className="max-w-3xl space-y-2">
        <p className="hud-label text-accent">{t('hub.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance">
          {t('solar.title')}
        </h1>
        <p className="text-muted">{t('solar.intro')}</p>
      </header>
      <SolarSystem />
      <section className="max-w-4xl space-y-2 text-sm text-muted">
        <h2 className="font-display text-lg font-semibold text-fg">{t('solar.honestTitle')}</h2>
        <ul className="list-disc space-y-1 pl-5">
          {(['positions', 'spin', 'maps', 'sky'] as const).map((k) => (
            <li key={k}>{t(`solar.honest.${k}`)}</li>
          ))}
        </ul>
      </section>
      <AstroFooter sources={SOURCES} />
    </article>
  );
}
