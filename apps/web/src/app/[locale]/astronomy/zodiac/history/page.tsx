import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';

import { ArtifactFigure } from '@/components/astro/ArtifactFigure';
import { AstroFooter } from '@/components/astro/AstroFooter';
import { SignCards } from '@/components/astro/SignCards';
import { SignMedia } from '@/components/astro/SignPhotos';
import { Prediction } from '@/components/biology/Prediction';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { Link } from '@/i18n/navigation';
import { type ArtifactId, SIGN_PHOTOS } from '@/lib/artifacts';
import type { SignId } from '@/lib/astro';
import { pageMetadata } from '@/lib/seo';

const PATH = '/astronomy/zodiac/history/';

/** Các chặng theo thời gian; `photo: null` là chặng không có ảnh hiện vật */
const ITEMS: readonly { id: string; photo: ArtifactId | null }[] = [
  { id: 'kudurru', photo: 'kudurru' },
  { id: 'mulapin', photo: 'mulapin' },
  { id: 'twelve', photo: null },
  { id: 'seleucid', photo: 'seleucid' },
  { id: 'dendera', photo: 'dendera' },
  { id: 'farnese', photo: 'farnese' },
  { id: 'ptolemy', photo: null },
  { id: 'bethalpha', photo: 'bethalpha' },
  { id: 'sufi', photo: 'sufi' },
  { id: 'chartres', photo: 'chartres' },
  { id: 'prague', photo: 'prague' },
  { id: 'tresriches', photo: 'tresriches' },
  { id: 'bayer', photo: 'bayer' },
  { id: 'kepler', photo: 'kepler' },
];

const VARIANTS: readonly { id: string; photos: readonly ArtifactId[] }[] = [
  { id: 'islamic', photos: ['ewer'] },
  { id: 'india', photos: ['jaipur'] },
  { id: 'mansions', photos: ['dunhuang', 'suzhou'] },
  { id: 'animals', photos: ['tang'] },
  { id: 'cat', photos: ['cat'] },
];

const SYSTEMS = ['babylon', 'west', 'rashi', 'nakshatra', 'xiu', 'animals'] as const;
const COLS = ['system', 'parts', 'follows', 'anchor'] as const;

const WIKI = [
  ['Zodiac', 'Zodiac'],
  ['Babylonian star catalogues', 'Babylonian_star_catalogues'],
  ['MUL.APIN', 'MUL.APIN'],
  ['Kudurru', 'Kudurru'],
  ['Dendera zodiac', 'Dendera_zodiac'],
  ['Farnese Atlas', 'Farnese_Atlas'],
  ['Beth Alpha', 'Beth_Alpha'],
  ['Prague astronomical clock', 'Prague_astronomical_clock'],
  ['Astrology in the medieval Islamic world', 'Astrology_in_the_medieval_Islamic_world'],
  ['Lunar station', 'Lunar_station'],
  ['Nakshatra', 'Nakshatra'],
  ['Twenty-Eight Mansions', 'Twenty-Eight_Mansions'],
  ['Dunhuang Star Chart', 'Dunhuang_Star_Chart'],
  ['Chinese zodiac', 'Chinese_zodiac'],
].map(([title, slug]) => ({
  title: `Wikipedia: ${title}`,
  href: `https://en.wikipedia.org/wiki/${slug}`,
}));

const SOURCES = [
  ...WIKI,
  {
    title: 'The Met: Ewer Base with Zodiac Medallions (91.1.530)',
    href: 'https://www.metmuseum.org/art/collection/search/444532',
  },
];

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/astronomy/zodiac/history'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'astronomy.history' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: PATH,
    title: t('title'),
    description: m('zodiacHistoryDescription'),
  });
}

/** Lịch sử 12 cung qua ảnh hiện vật thật, tên gốc của từng cung và các biến thể. */
export default async function ZodiacHistoryPage({
  params,
}: PageProps<'/[locale]/astronomy/zodiac/history'>) {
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
          [t('history.title'), PATH],
        ])}
      />
      <JsonLd
        data={articleLd(locale, PATH, t('history.title'), m('zodiacHistoryDescription'), 12)}
      />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('hub.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('history.title')}
        </h1>
        <p className="text-lg text-muted">{t('history.intro')}</p>
      </header>

      <div className="max-w-2xl">
        <Prediction ns="astronomy.history.q.aries" labels="astronomy.predict" />
      </div>

      <section className="space-y-6">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('history.timelineTitle')}</h2>
          <p className="text-muted">{t('history.timelineIntro')}</p>
        </div>
        <ol
          aria-label={t('history.timelineTitle')}
          className="space-y-10 border-l-2 border-border pl-5 sm:pl-8"
        >
          {ITEMS.map(({ id, photo }) => (
            <li key={id} className="relative grid gap-5 md:grid-cols-2">
              <span
                aria-hidden
                className="absolute top-1.5 -left-[1.7rem] size-3 rounded-full border-2 border-bg bg-accent sm:-left-[2.45rem]"
              />
              <div className="space-y-2">
                <p className="tabular font-mono text-sm text-accent">
                  {t(`history.items.${id}.when`)}
                </p>
                <h3 className="font-display text-xl font-semibold">
                  {t(`history.items.${id}.title`)}
                </h3>
                <p>{t(`history.items.${id}.text`)}</p>
              </div>
              {photo && <ArtifactFigure id={photo} />}
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted">{t('history.draft')}</p>
      </section>

      <section className="space-y-4">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('history.signsTitle')}</h2>
          <p className="text-muted">{t('history.signsIntro')}</p>
        </div>
        <SignCards
          media={
            Object.fromEntries(
              SIGN_PHOTOS.map((p) => [p.sign, <SignMedia key={p.sign} photos={p} />])
            ) as Record<SignId, ReactNode>
          }
        />
      </section>

      <section className="space-y-4">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('history.variantsTitle')}</h2>
          <p className="text-muted">{t('history.variantsIntro')}</p>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <caption className="sr-only">{t('history.table.caption')}</caption>
            <thead>
              <tr className="border-b border-border">
                {COLS.map((c) => (
                  <th key={c} scope="col" className="px-4 py-2 font-medium text-muted">
                    {t(`history.table.${c}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SYSTEMS.map((s) => (
                <tr key={s}>
                  {COLS.map((c) =>
                    c === 'system' ? (
                      <th key={c} scope="row" className="px-4 py-2 font-medium">
                        {t(`history.table.rows.${s}.${c}`)}
                      </th>
                    ) : (
                      <td key={c} className="px-4 py-2">
                        {t(`history.table.rows.${s}.${c}`)}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {VARIANTS.map(({ id, photos }) => (
            <li
              key={id}
              className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <h3 className="font-display text-lg font-semibold">
                {t(`history.variants.${id}.title`)}
              </h3>
              <p>{t(`history.variants.${id}.text`)}</p>
              {photos.map((p) => (
                <ArtifactFigure key={p} id={p} />
              ))}
            </li>
          ))}
        </ul>
      </section>

      <Link
        href="/astronomy/zodiac/astrology-tests"
        className="glow-hover hud-frame group block max-w-3xl space-y-1 rounded-2xl border border-border bg-surface p-5 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <p className="hud-label text-accent">{t('zodiac.nextTitle')}</p>
        <p className="flex items-center gap-2 font-display text-xl font-semibold">
          {t('tests.title')}
          <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
        </p>
        <p className="text-muted">{t('history.nextText')}</p>
      </Link>

      <AstroFooter sources={SOURCES} />
    </article>
  );
}
