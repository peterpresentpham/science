'use client';

import { useLocale, useTranslations } from 'next-intl';

import { checkJar, type JarKind, PLANT_BY_SLUG, PLANTS } from '@/lib/plants';
import { setUrlParams, useUrlParam } from '@/lib/url-state';

const KINDS: readonly JarKind[] = ['closed', 'open'];
const MAX = 5;
const chip =
  'rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 aria-pressed:border-accent aria-pressed:bg-accent/10';

/** Tự dựng bình: chọn kiểu bình và tối đa 5 cây, xem cây nào chưa hợp. Lưu ở `?jar=&plants=`. */
export function TerrariumBuilder() {
  const t = useTranslations('plants.jar.builder');
  const locale = useLocale() as 'vi' | 'en';
  const [jarParam, setJar] = useUrlParam('jar');
  const [plantsParam] = useUrlParam('plants');
  const kind: JarKind = jarParam === 'open' ? 'open' : 'closed';
  const slugs = (plantsParam?.split(',') ?? [])
    .filter((s, i, all) => PLANT_BY_SLUG.has(s) && all.indexOf(s) === i)
    .slice(0, MAX);
  const issues = checkJar(
    kind,
    slugs.map((s) => PLANT_BY_SLUG.get(s)!)
  );
  const toggle = (slug: string) => {
    const next = slugs.includes(slug) ? slugs.filter((s) => s !== slug) : [...slugs, slug];
    setUrlParams({ plants: next.length ? next.join(',') : null });
  };
  return (
    <section
      aria-label={t('title')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('kind')}>
        <span className="hud-label mr-1 text-muted">{t('kind')}</span>
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === kind}
            onClick={() => setJar(k === 'closed' ? null : k)}
            className={chip}
          >
            {t(`kinds.${k}`)}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        <p className="hud-label text-muted">{t('pick', { n: slugs.length, max: MAX })}</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('plants')}>
          {PLANTS.map((p) => (
            <button
              key={p.slug}
              type="button"
              aria-pressed={slugs.includes(p.slug)}
              disabled={!slugs.includes(p.slug) && slugs.length >= MAX}
              onClick={() => toggle(p.slug)}
              className={chip}
            >
              {p.name[locale]}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-bg p-4 text-sm" aria-live="polite">
        {slugs.length === 0 ? (
          <p className="text-muted">{t('empty')}</p>
        ) : issues.length === 0 ? (
          <p className="font-medium">{t('ok')}</p>
        ) : (
          <ul className="list-disc space-y-1 pl-5">
            {issues.map((i) =>
              'slug' in i ? (
                <li key={`${i.type}-${i.slug}`}>
                  {t(`issue.${i.type}`, { plant: PLANT_BY_SLUG.get(i.slug)!.name[locale] })}
                </li>
              ) : (
                <li key={i.type}>{t(`issue.${i.type}`)}</li>
              )
            )}
          </ul>
        )}
      </div>
    </section>
  );
}
