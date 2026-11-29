import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { MassScale } from '@/components/physics/MassScale';
import { StandardModelTable } from '@/components/physics/StandardModelTable';
import { breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/physics/particles'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'physics.sm' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/physics/particles/',
    title: t('title'),
    description: m('particlesDescription'),
  });
}

/** Bảng Mô hình Chuẩn đầy đủ và thang khối lượng của 17 hạt cơ bản. */
export default async function ParticlesPage({ params }: PageProps<'/[locale]/physics/particles'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('physics.sm');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-5xl space-y-10">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('physics'), '/physics/'],
          [t('title'), '/physics/particles/'],
        ])}
      />
      <header className="max-w-3xl space-y-3">
        <h1 className="font-display text-4xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-lg text-muted">{t('intro')}</p>
      </header>
      <StandardModelTable />
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1 rounded-2xl border border-border bg-surface p-4 shadow-card">
          <h2 className="font-display text-lg font-semibold">{t('fermionsTitle')}</h2>
          <p className="text-sm text-muted">{t('fermions')}</p>
        </div>
        <div className="space-y-1 rounded-2xl border border-border bg-surface p-4 shadow-card">
          <h2 className="font-display text-lg font-semibold">{t('bosonsTitle')}</h2>
          <p className="text-sm text-muted">{t('bosons')}</p>
        </div>
      </section>
      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('massTitle')}</h2>
          <p className="max-w-prose text-muted">{t('massIntro')}</p>
        </div>
        <MassScale />
      </section>
      <p className="text-xs text-muted">{t('source')}</p>
    </article>
  );
}
