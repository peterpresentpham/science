import { BookOpen, GraduationCap, History } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { BubbleChamber } from '@/components/home/BubbleChamber';
import { DomainCards } from '@/components/home/DomainCards';
import { ScaleLadder } from '@/components/home/ScaleLadder';
import { JsonLd, websiteLd } from '@/components/seo/JsonLd';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/',
    title: t('siteTitle'),
    description: t('siteDescription'),
    absoluteTitle: true,
  });
}

const SHARED = [
  { href: '/learn', key: 'learn', icon: GraduationCap },
  { href: '/lessons', key: 'lessons', icon: BookOpen },
  { href: '/timeline', key: 'timeline', icon: History },
] as const;

/** Trang chủ: các mảng khoa học, thang kích thước nối các mảng, và phần học dùng chung. */
export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const tn = await getTranslations('nav');
  const m = await getTranslations('meta');
  return (
    <div className="mx-auto max-w-6xl space-y-14">
      <JsonLd data={websiteLd(locale, m('siteDescription'))} />
      <header className="relative isolate pt-6 pb-4 sm:pt-12 sm:pb-8">
        <BubbleChamber className="absolute inset-x-[-1rem] -top-6 -z-10 h-[calc(100%+4rem)] w-[calc(100%+2rem)] [mask-image:radial-gradient(ellipse_70%_75%_at_70%_45%,#000_30%,transparent_100%)]" />
        <div className="max-w-3xl space-y-4">
          <p className="hud-label text-accent">
            <span aria-hidden>[ </span>
            {t('eyebrow')}
            <span aria-hidden> ]</span>
          </p>
          <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            {t('title')}
          </h1>
          <p className="max-w-2xl text-lg text-muted">{t('intro')}</p>
        </div>
      </header>

      <DomainCards />

      <section className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold">{t('scaleTitle')}</h2>
          <p className="text-muted">{t('scaleIntro')}</p>
        </div>
        <ScaleLadder />
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('sharedTitle')}</h2>
          <p className="text-muted">{t('sharedIntro')}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {SHARED.map(({ href, key, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="glow-hover hud-frame flex h-full gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card hover:-translate-y-0.5"
              >
                <Icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <span className="space-y-0.5">
                  <span className="block font-medium">{tn(key)}</span>
                  <span className="block text-sm text-muted">{t(`shared.${key}`)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
