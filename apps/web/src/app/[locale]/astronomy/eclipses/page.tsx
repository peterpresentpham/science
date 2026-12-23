import { TriangleAlert } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AstroFooter, FactCards } from '@/components/astro/AstroFooter';
import { EclipseDemo } from '@/components/eclipse/EclipseDemo';
import { breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  { title: 'NASA: Eclipse Web Site (F. Espenak)', href: 'https://eclipse.gsfc.nasa.gov/' },
  {
    title: 'Meeus, Astronomical Algorithms (1998), ch. 25, 47, 54',
    href: 'https://search.worldcat.org/isbn/9780943396613',
  },
  {
    title: 'American Astronomical Society: Solar Eclipse Eye Safety',
    href: 'https://eclipse.aas.org/eye-safety',
  },
  {
    title: 'Solar System Scope: Solar Textures (CC BY 4.0)',
    href: 'https://www.solarsystemscope.com/textures/',
  },
];

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/astronomy/eclipses'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'astronomy.eclipse' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/astronomy/eclipses/',
    title: t('title'),
    description: m('eclipsesDescription'),
  });
}

/** Nhật thực và nguyệt thực: mô phỏng các kỳ có thật, bóng tối và bóng nửa tối, vì sao không phải tháng nào cũng có. */
export default async function EclipsesPage({ params }: PageProps<'/[locale]/astronomy/eclipses'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('astronomy');
  const m = await getTranslations('meta');
  return (
    <article className="space-y-8">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('astronomy'), '/astronomy/'],
          [t('eclipse.title'), '/astronomy/eclipses/'],
        ])}
      />
      <header className="max-w-3xl space-y-2">
        <p className="hud-label text-accent">{t('hub.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance">
          {t('eclipse.title')}
        </h1>
        <p className="text-muted">{t('eclipse.intro')}</p>
      </header>
      <EclipseDemo />
      <section className="max-w-4xl space-y-2">
        <h2 className="font-display text-2xl font-semibold">{t('eclipse.cones.title')}</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-muted">
          {(['penumbra', 'umbra', 'annular', 'lunar'] as const).map((k) => (
            <li key={k}>{t(`eclipse.cones.${k}`)}</li>
          ))}
        </ul>
      </section>
      <p className="flex max-w-4xl gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
        <TriangleAlert className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
        <span>{t('eclipse.safety')}</span>
      </p>
      <FactCards ns="astronomy.eclipse" ids={['vietnam', 'coincidence', 'red', 'leaving']} />
      <section className="max-w-4xl space-y-2 text-sm text-muted">
        <h2 className="font-display text-lg font-semibold text-fg">{t('eclipse.honestTitle')}</h2>
        <ul className="list-disc space-y-1 pl-5">
          {(['time', 'look', 'moon'] as const).map((k) => (
            <li key={k}>{t(`eclipse.honest.${k}`)}</li>
          ))}
        </ul>
      </section>
      <AstroFooter sources={SOURCES} />
    </article>
  );
}
