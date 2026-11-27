import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/privacy'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'privacy' });
  return pageMetadata({
    locale,
    path: '/privacy/',
    title: t('title'),
    description: t('intro'),
  });
}

const SECTIONS = ['local', 'pubchem', 'offline', 'noTracking'] as const;

/** Trang quyền riêng tư: nói rõ site tĩnh không thu thập gì, và khi nào trình duyệt gọi sang bên thứ ba. */
export default async function PrivacyPage({ params }: PageProps<'/[locale]/privacy'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('privacy');
  const feedback = process.env.NEXT_PUBLIC_FEEDBACK_URL;
  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-2">
        <h1 className="font-display text-4xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-muted">{t('intro')}</p>
      </header>
      {SECTIONS.map((k) => (
        <section key={k} className="space-y-2">
          <h2 className="font-display text-xl font-semibold">{t(`${k}.title`)}</h2>
          <p className="text-muted">{t(`${k}.body`)}</p>
        </section>
      ))}
      {feedback && (
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold">{t('report.title')}</h2>
          <p className="text-muted">
            {t('report.body')}{' '}
            <a href={feedback} target="_blank" rel="noreferrer" className="text-fg underline">
              {t('report.link')}
            </a>
          </p>
        </section>
      )}
    </article>
  );
}
