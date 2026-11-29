import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { BranchCompare } from '@/components/biology/CellCards';
import { Antibody, CellIcon } from '@/components/biology/CellGlyph';
import { ImmuneJourney } from '@/components/biology/ImmuneJourney';
import { ImmunityFooter, OPENSTAX_IMMUNE } from '@/components/biology/ImmunityFooter';
import { OrganMap } from '@/components/biology/OrganMap';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { Link } from '@/i18n/navigation';
import { branchColor, IMMUNE_CELLS } from '@/lib/bio';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  OPENSTAX_IMMUNE,
  {
    title: 'NIAID (NIH): Immune System Overview',
    href: 'https://www.niaid.nih.gov/research/immune-system-overview',
  },
  { title: 'Wikipedia: Inflammation', href: 'https://en.wikipedia.org/wiki/Inflammation' },
  { title: 'Wikipedia: White blood cell', href: 'https://en.wikipedia.org/wiki/White_blood_cell' },
  { title: 'Wikipedia: Lymphatic system', href: 'https://en.wikipedia.org/wiki/Lymphatic_system' },
];

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/biology/immunity'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'biology.immunity' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/biology/immunity/',
    title: t('title'),
    description: m('immunityDescription'),
  });
}

/** Hệ miễn dịch: hành trình một vết xước, hai lớp phòng thủ, các tế bào miễn dịch. */
export default async function ImmunityPage({ params }: PageProps<'/[locale]/biology/immunity'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('biology.immunity');
  const c = await getTranslations('biology.cells');
  const mm = await getTranslations('biology.memory');
  const ab = await getTranslations('biology.antibody');
  const hd = await getTranslations('biology.herd');
  const bl = await getTranslations('biology.blood');
  const ds = await getTranslations('biology.disorders');
  const my = await getTranslations('biology.myths');
  const m = await getTranslations('meta');
  return (
    <article className="mx-auto max-w-6xl space-y-14">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('biology'), '/biology/'],
          [t('eyebrow'), '/biology/immunity/'],
        ])}
      />
      <JsonLd
        data={articleLd(locale, '/biology/immunity/', t('title'), m('immunityDescription'), 10)}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('title')}
        </h1>
        <p className="text-lg text-muted">{t('intro')}</p>
      </header>

      <ImmuneJourney />

      <section className="space-y-4">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('twoTitle')}</h2>
          <p className="text-muted">{t('twoIntro')}</p>
        </div>
        <BranchCompare />
      </section>

      <section className="space-y-4">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('organsTitle')}</h2>
          <p className="text-muted">{t('organsIntro')}</p>
        </div>
        <OrganMap />
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">{t('moreTitle')}</h2>
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          <li>
            <Link
              href="/biology/immunity/cells"
              className="glow-hover hud-frame group flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div aria-hidden className="flex flex-wrap gap-1">
                {IMMUNE_CELLS.map((c) => (
                  <CellIcon
                    key={c.slug}
                    slug={c.slug}
                    color={branchColor(c.branch)}
                    className="size-8"
                  />
                ))}
              </div>
              <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                {c('title')}
                <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
              </h3>
              <p className="text-muted">{t('cellsBlurb')}</p>
            </Link>
          </li>
          <li>
            <Link
              href="/biology/immunity/memory"
              className="glow-hover hud-frame group flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg viewBox="0 0 160 32" className="h-8 w-auto self-start" aria-hidden>
                <path
                  d="M2 30 C20 30 24 22 32 20 S44 30 60 30"
                  style={{ fill: 'none', stroke: 'var(--bio-adaptive)', strokeWidth: 2.5 }}
                />
                <path
                  d="M84 30 C92 30 94 2 104 2 S130 18 158 22"
                  style={{ fill: 'none', stroke: 'var(--bio-adaptive)', strokeWidth: 2.5 }}
                />
                <text x={66} y={26} style={{ fontSize: 14, fill: 'var(--muted)' }}>
                  ⋯
                </text>
              </svg>
              <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                {mm('title')}
                <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
              </h3>
              <p className="text-muted">{t('memoryBlurb')}</p>
            </Link>
          </li>
          <li>
            <Link
              href="/biology/immunity/antibodies"
              className="glow-hover hud-frame group flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg viewBox="-20 -14 40 24" className="h-8 w-auto self-start" aria-hidden>
                <g transform="scale(1.1)">
                  <Antibody color={branchColor('adaptive')} />
                </g>
              </svg>
              <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                {ab('title')}
                <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
              </h3>
              <p className="text-muted">{t('antibodiesBlurb')}</p>
            </Link>
          </li>
          <li>
            <Link
              href="/biology/immunity/herd"
              className="glow-hover hud-frame group flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg viewBox="0 0 64 16" className="h-8 w-auto self-start" aria-hidden>
                {Array.from({ length: 8 }, (_, i) => (
                  <circle
                    key={i}
                    cx={4 + i * 8}
                    cy={8}
                    r={3}
                    style={{
                      fill:
                        i === 3 ? 'var(--bio-germ)' : i % 3 ? 'var(--bio-adaptive)' : 'transparent',
                      stroke: i % 3 || i === 3 ? 'none' : 'var(--muted)',
                    }}
                  />
                ))}
              </svg>
              <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                {hd('title')}
                <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
              </h3>
              <p className="text-muted">{t('herdBlurb')}</p>
            </Link>
          </li>
          <li>
            <Link
              href="/biology/immunity/blood-types"
              className="glow-hover hud-frame group flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg viewBox="0 0 64 16" className="h-8 w-auto self-start" aria-hidden>
                {['O', 'A', 'B', 'AB'].map((g, i) => (
                  <g key={g}>
                    <circle
                      cx={8 + i * 16}
                      cy={8}
                      r={6.5}
                      style={{ fill: 'var(--bio-blood)', opacity: 0.85 }}
                    />
                    <text
                      x={8 + i * 16}
                      y={11}
                      textAnchor="middle"
                      style={{ fontSize: 7, fill: '#fff', fontWeight: 600 }}
                    >
                      {g}
                    </text>
                  </g>
                ))}
              </svg>
              <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                {bl('title')}
                <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
              </h3>
              <p className="text-muted">{t('bloodBlurb')}</p>
            </Link>
          </li>
          <li>
            <Link
              href="/biology/immunity/disorders"
              className="glow-hover hud-frame group flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg viewBox="0 0 48 16" className="h-8 w-auto self-start" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <rect
                    key={i}
                    x={i * 16 + 1}
                    y={1}
                    width={14}
                    height={14}
                    rx={3}
                    style={{
                      fill: `color-mix(in oklch, ${i === 1 ? 'var(--series-3)' : 'var(--danger)'} 35%, transparent)`,
                    }}
                  />
                ))}
              </svg>
              <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                {ds('title')}
                <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
              </h3>
              <p className="text-muted">{t('disordersBlurb')}</p>
            </Link>
          </li>
          <li>
            <Link
              href="/biology/immunity/myths"
              className="glow-hover hud-frame group flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg viewBox="0 0 40 16" className="h-8 w-auto self-start" aria-hidden>
                <rect
                  x={1}
                  y={1}
                  width={16}
                  height={14}
                  rx={3}
                  style={{ fill: 'none', stroke: 'var(--muted)', strokeWidth: 1.5 }}
                />
                <text
                  x={9}
                  y={12}
                  textAnchor="middle"
                  style={{ fontSize: 10, fill: 'var(--muted)' }}
                >
                  ?
                </text>
                <rect
                  x={23}
                  y={1}
                  width={16}
                  height={14}
                  rx={3}
                  style={{ fill: 'color-mix(in oklch, var(--series-3) 35%, transparent)' }}
                />
                <path
                  d="M27 8 L30 11 L35 5"
                  style={{ fill: 'none', stroke: 'var(--fg)', strokeWidth: 1.5 }}
                />
              </svg>
              <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                {my('title')}
                <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
              </h3>
              <p className="text-muted">{t('mythsBlurb')}</p>
            </Link>
          </li>
        </ul>
      </section>

      <ImmunityFooter sources={SOURCES} />
    </article>
  );
}
