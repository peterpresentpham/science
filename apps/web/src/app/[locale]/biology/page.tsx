import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { CellIcon } from '@/components/biology/CellGlyph';
import { ScaleLadder } from '@/components/home/ScaleLadder';
import { LeafArt } from '@/components/plants/LeafArt';
import { breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { Link } from '@/i18n/navigation';
import { type Branch, branchColor, cellHref, cellsByBranch } from '@/lib/bio';
import { PLANT_BY_SLUG, PLANT_COLORS } from '@/lib/plants';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'biology.hub' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/biology/',
    title: t('title'),
    description: m('biologyDescription'),
  });
}

const PLANT_ART = ['pothos', 'fittonia', 'tradescantia-zebrina', 'peacock-begonia'];
const TOPIC_ART = [
  'neutrophil',
  'macrophage',
  'dendritic-cell',
  'helper-t',
  'b-cell',
  'plasma-cell',
];

/** Trang gốc mảng Sinh học: các chủ đề (hiện có Hệ miễn dịch), hai lớp phòng thủ, thang kích thước. */
export default async function BiologyHomePage({ params }: PageProps<'/[locale]/biology'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as 'vi' | 'en';
  const t = await getTranslations('biology');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-5xl space-y-12">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('biology'), '/biology/'],
        ])}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('hub.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight">
          {t('hub.title')}
        </h1>
        <p className="text-lg text-muted">{t('hub.intro')}</p>
      </header>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">{t('hub.topicsTitle')}</h2>
        <Link
          href="/biology/immunity"
          className="glow-hover hud-frame group grid gap-5 rounded-3xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[1fr_1.2fr] sm:p-6"
        >
          <div
            aria-hidden
            className="grid grid-cols-3 place-items-center gap-2 rounded-2xl border border-border bg-bg [background-image:radial-gradient(circle_at_50%_120%,color-mix(in_oklch,var(--accent)_22%,transparent),transparent_70%)] p-4"
          >
            {TOPIC_ART.map((slug, i) => (
              <CellIcon
                key={slug}
                slug={slug}
                color={branchColor(i < 3 ? 'innate' : 'adaptive')}
                className="size-16 sm:size-20"
              />
            ))}
          </div>
          <div className="flex flex-col justify-center gap-2">
            <p className="hud-label text-accent">01 · immunity</p>
            <h3 className="flex items-center gap-2 font-display text-2xl font-semibold">
              {t('hub.immunityTitle')}
              <ArrowRight className="size-5 transition group-hover:translate-x-1" aria-hidden />
            </h3>
            <p className="text-muted">{t('hub.immunityBlurb')}</p>
            <span className="mt-2 inline-flex w-max items-center gap-1 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white dark:text-bg">
              {t('hub.immunityCta')} <ArrowRight className="size-4" aria-hidden />
            </span>
          </div>
        </Link>
        <Link
          href="/biology/plants"
          className="glow-hover hud-frame group grid gap-5 rounded-3xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[1fr_1.2fr] sm:p-6"
        >
          <div
            aria-hidden
            className="flex h-44 items-end justify-center gap-3 rounded-2xl border border-border bg-bg [background-image:radial-gradient(circle_at_50%_120%,color-mix(in_oklch,var(--accent)_22%,transparent),transparent_70%)] p-4"
          >
            {PLANT_ART.map((slug) => {
              const p = PLANT_BY_SLUG.get(slug)!;
              return (
                <LeafArt
                  key={slug}
                  id={`bio-hub-${slug}`}
                  shape={p.shape}
                  pattern={p.pattern}
                  colors={PLANT_COLORS.get(slug)!}
                  className="h-full w-auto"
                />
              );
            })}
          </div>
          <div className="flex flex-col justify-center gap-2">
            <p className="hud-label text-accent">02 · plants</p>
            <h3 className="flex items-center gap-2 font-display text-2xl font-semibold">
              {t('hub.plantsTitle')}
              <ArrowRight className="size-5 transition group-hover:translate-x-1" aria-hidden />
            </h3>
            <p className="text-muted">{t('hub.plantsBlurb')}</p>
            <span className="mt-2 inline-flex w-max items-center gap-1 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white dark:text-bg">
              {t('hub.plantsCta')} <ArrowRight className="size-4" aria-hidden />
            </span>
          </div>
        </Link>
      </section>

      <section className="space-y-4">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('hub.branchesTitle')}</h2>
          <p className="text-muted">{t('hub.branchesIntro')}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {(['innate', 'adaptive'] as Branch[]).map((b) => (
            <div
              key={b}
              className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                <span
                  aria-hidden
                  className="size-3 rounded-full"
                  style={{ background: branchColor(b) }}
                />
                {t(`branch.${b}.name`)}
              </h3>
              <p className="text-sm text-muted">
                {t('immunity.rowSpeed')}: <span className="text-fg">{t(`branch.${b}.speed`)}</span>
              </p>
              <ul className="flex flex-wrap gap-1.5">
                {cellsByBranch(b).map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={cellHref(c.slug)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border py-0.5 pr-3 pl-1 text-sm hover:border-accent hover:text-accent"
                    >
                      <CellIcon slug={c.slug} color={branchColor(b)} className="size-6" />
                      {c.name[l]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold">{t('hub.scaleTitle')}</h2>
          <p className="text-muted">{t('hub.scaleIntro')}</p>
        </div>
        <ScaleLadder only={['cell', 'bacterium', 'virus', 'molecule', 'atom']} />
      </section>
    </article>
  );
}
