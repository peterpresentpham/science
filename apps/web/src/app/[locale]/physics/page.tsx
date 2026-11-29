import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { ScaleLadder } from '@/components/home/ScaleLadder';
import { ForcesTable } from '@/components/physics/ForcesTable';
import { StandardModelTable } from '@/components/physics/StandardModelTable';
import { breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/physics'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'physics.hub' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/physics/',
    title: t('title'),
    description: m('physicsDescription'),
  });
}

/** Trang gốc mảng Vật lý: bảng Mô hình Chuẩn rút gọn, bốn lực cơ bản, thang kích thước. */
export default async function PhysicsHomePage({ params }: PageProps<'/[locale]/physics'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('physics.hub');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-5xl space-y-12">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('physics'), '/physics/'],
        ])}
      />
      <header className="max-w-3xl space-y-3">
        <p className="font-mono text-xs tracking-wide text-accent uppercase">{t('eyebrow')}</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-lg text-muted">{t('intro')}</p>
      </header>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold">{t('smTitle')}</h2>
            <p className="max-w-prose text-muted">{t('smIntro')}</p>
          </div>
          <Link
            href="/physics/particles"
            className="inline-flex items-center gap-1 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white dark:text-bg"
          >
            {t('smCta')} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <StandardModelTable />
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('forcesTitle')}</h2>
          <p className="max-w-prose text-muted">{t('forcesIntro')}</p>
        </div>
        <ForcesTable />
        <p className="text-xs text-muted">{t('forcesNote')}</p>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold">{t('scaleTitle')}</h2>
          <p className="text-muted">{t('scaleIntro')}</p>
        </div>
        <ScaleLadder only={['molecule', 'atom', 'nucleus', 'nucleon', 'quark']} />
      </section>
    </article>
  );
}
