import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AstroFooter } from '@/components/astro/AstroFooter';
import { ChanceTest } from '@/components/astro/ChanceTest';
import { ForerTest } from '@/components/astro/ForerTest';
import { GravityCompare } from '@/components/astro/GravityCompare';
import { SeasonOrSign } from '@/components/astro/SeasonOrSign';
import { Prediction } from '@/components/biology/Prediction';
import { articleLd, breadcrumbLd, JsonLd } from '@/components/seo/JsonLd';
import { pageMetadata } from '@/lib/seo';

const SOURCES = [
  {
    title: 'Carlson S. (1985). A double-blind test of astrology. Nature 318, 419–425',
    href: 'https://doi.org/10.1038/318419a0',
  },
  {
    title:
      'Dean G., Kelly I. W. (2003). Is astrology relevant to consciousness and psi? Journal of Consciousness Studies 10 (6–7), 175–198',
    href: 'http://skepticalmedia.com/astrology/Is_Astrology_Relevant_to_Consciousness_and_Psi.pdf',
  },
  {
    title:
      'Hartmann P., Reuter M., Nyborg H. (2006). The relationship between date of birth and individual differences in personality and general intelligence. Personality and Individual Differences 40 (7), 1349–1362',
    href: 'https://doi.org/10.1016/j.paid.2005.11.017',
  },
  {
    title:
      'Mayo J., White O., Eysenck H. J. (1978). An empirical study of the relation between astrological factors and personality. Journal of Social Psychology 105, 229–236',
    href: 'https://doi.org/10.1080/00224545.1978.9924119',
  },
  { title: 'Wikipedia: Mars effect', href: 'https://en.wikipedia.org/wiki/Mars_effect' },
  {
    title:
      'Boland M. R. et al. (2015). Birth month affects lifetime disease risk: a phenome-wide method. JAMIA 22 (5), 1042–1053',
    href: 'https://doi.org/10.1093/jamia/ocv046',
  },
  {
    title:
      'Willer C. J. et al. (2005). Timing of birth and risk of multiple sclerosis: population based study. BMJ 330, 120',
    href: 'https://doi.org/10.1136/bmj.38301.686030.63',
  },
  {
    title:
      'Staples J., Ponsonby A.-L., Lim L. (2010). Low maternal exposure to ultraviolet radiation in pregnancy, month of birth, and risk of multiple sclerosis in offspring. BMJ 340, c1640',
    href: 'https://doi.org/10.1136/bmj.c1640',
  },
  {
    title: 'Wikipedia: Relative age effect',
    href: 'https://en.wikipedia.org/wiki/Relative_age_effect',
  },
  {
    title:
      'Forer B. R. (1949). The fallacy of personal validation. Journal of Abnormal and Social Psychology 44 (1), 118–123',
    href: 'https://doi.org/10.1037/h0059240',
  },
  {
    title: 'Wikipedia: Astrology and science',
    href: 'https://en.wikipedia.org/wiki/Astrology_and_science',
  },
  {
    title: 'NASA: Planetary Fact Sheet',
    href: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
  },
];

const CLAIMS = ['sun', 'chart', 'transit'] as const;
const STUDIES = ['carlson', 'twins', 'hartmann', 'selfattr', 'mars'] as const;
const PARTS = [
  ['claims', 'claims'],
  ['studies', 'studies'],
  ['season', 'season'],
  ['gravity', 'gravity'],
  ['forer', 'forer'],
] as const;

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/astronomy/zodiac/astrology-tests'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'astronomy.tests' });
  const m = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/astronomy/zodiac/astrology-tests/',
    title: t('title'),
    description: m('zodiacTestsDescription'),
  });
}

function Heading({ id, title, intro }: { id: string; title: string; intro: string }) {
  return (
    <div className="max-w-3xl space-y-1">
      <h2 id={id} className="scroll-mt-24 font-display text-2xl font-semibold">
        {title}
      </h2>
      <p className="text-muted">{intro}</p>
    </div>
  );
}

/** Chiêm tinh dưới góc nhìn khoa học: khẳng định, phép thử, tháng sinh, lực hút, hiệu ứng Forer. */
export default async function AstrologyTestsPage({
  params,
}: PageProps<'/[locale]/astronomy/zodiac/astrology-tests'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('astronomy');
  const m = await getTranslations('meta');
  const path = '/astronomy/zodiac/astrology-tests/';
  return (
    <article className="mx-auto max-w-6xl space-y-12">
      <JsonLd
        data={breadcrumbLd(locale, [
          [m('home'), '/'],
          [m('astronomy'), '/astronomy/'],
          [t('zodiac.title'), '/astronomy/zodiac/'],
          [t('tests.title'), path],
        ])}
      />
      <JsonLd data={articleLd(locale, path, t('tests.title'), m('zodiacTestsDescription'), 10)} />
      <header className="max-w-3xl space-y-3">
        <p className="hud-label text-accent">{t('hub.eyebrow')}</p>
        <h1 className="text-glow font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t('tests.title')}
        </h1>
        <p className="text-lg text-muted">{t('tests.intro')}</p>
      </header>

      <nav aria-label={t('tests.toc')} className="max-w-3xl">
        <ol className="flex flex-wrap gap-1.5 text-sm">
          {PARTS.map(([id, key]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="block rounded-full border border-border px-3 py-1 outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t(`tests.${key}.title`)}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="max-w-2xl">
        <Prediction ns="astronomy.tests.q.doctor" labels="astronomy.predict" />
      </div>

      <section className="space-y-4">
        <Heading id="claims" title={t('tests.claims.title')} intro={t('tests.claims.intro')} />
        <ul className="grid gap-3 md:grid-cols-3">
          {CLAIMS.map((c) => (
            <li
              key={c}
              className="space-y-1.5 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <h3 className="font-display text-lg font-semibold">
                {t(`tests.claims.items.${c}.title`)}
              </h3>
              <p className="text-muted">{t(`tests.claims.items.${c}.text`)}</p>
            </li>
          ))}
        </ul>
        <p className="max-w-3xl text-sm">{t('tests.claims.note')}</p>
      </section>

      <section className="space-y-4">
        <Heading id="studies" title={t('tests.studies.title')} intro={t('tests.studies.intro')} />
        <ol className="space-y-3">
          {STUDIES.map((s) => (
            <li
              key={s}
              className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <div>
                <h3 className="font-display text-lg font-semibold">
                  {t(`tests.studies.items.${s}.title`)}
                </h3>
                <p className="text-xs text-muted">{t(`tests.studies.items.${s}.where`)}</p>
              </div>
              <dl className="grid gap-3 text-sm md:grid-cols-2">
                <div className="space-y-1">
                  <dt className="hud-label text-muted">{t('tests.studies.method')}</dt>
                  <dd>{t(`tests.studies.items.${s}.method`)}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="hud-label text-accent">{t('tests.studies.result')}</dt>
                  <dd>{t(`tests.studies.items.${s}.result`)}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
        <div className="max-w-3xl space-y-1 pt-2">
          <h3 className="font-display text-xl font-semibold">{t('tests.studies.chanceTitle')}</h3>
          <p className="text-muted">{t('tests.studies.chanceIntro')}</p>
        </div>
        <ChanceTest />
      </section>

      <section className="space-y-4">
        <Heading id="season" title={t('tests.season.title')} intro={t('tests.season.intro')} />
        <ul className="grid gap-3 md:grid-cols-2">
          {(['boland', 'rae'] as const).map((k) => (
            <li
              key={k}
              className="space-y-1.5 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <h3 className="font-display text-lg font-semibold">{t(`tests.season.${k}.title`)}</h3>
              <p className="text-muted">{t(`tests.season.${k}.text`)}</p>
            </li>
          ))}
        </ul>
        <div className="max-w-3xl space-y-1 pt-2">
          <h3 className="font-display text-xl font-semibold">{t('tests.season.testTitle')}</h3>
          <p className="text-muted">{t('tests.season.testIntro')}</p>
        </div>
        <SeasonOrSign />
      </section>

      <section className="space-y-4">
        <Heading id="gravity" title={t('tests.gravity.title')} intro={t('tests.gravity.intro')} />
        <GravityCompare />
      </section>

      <section className="space-y-4">
        <Heading id="forer" title={t('tests.forer.title')} intro={t('tests.forer.intro')} />
        <ForerTest />
      </section>

      <section className="max-w-3xl space-y-2 rounded-2xl border border-accent/60 bg-accent/5 p-5">
        <h2 className="font-display text-xl font-semibold">{t('tests.summaryTitle')}</h2>
        <p>{t('tests.summary')}</p>
      </section>

      <AstroFooter sources={SOURCES} />
    </article>
  );
}
