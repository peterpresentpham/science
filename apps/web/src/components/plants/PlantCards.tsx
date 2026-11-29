import { ArrowRight, Droplets, ExternalLink, FlaskRound, Sun, Wind } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { leafLabHref, type Plant, PLANT_COLORS, plantAnchor, PLANTS } from '@/lib/plants';

import { LeafArt } from './LeafArt';

function PlantCard({ plant, locale }: { plant: Plant; locale: 'vi' | 'en' }) {
  const t = useTranslations('plants');
  return (
    <li
      id={plantAnchor(plant.slug)}
      className="glow-hover flex scroll-mt-24 flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card target:border-accent target:ring-2 target:ring-ring"
    >
      <div className="flex items-start gap-3">
        <LeafArt
          id={`card-${plant.slug}`}
          shape={plant.shape}
          pattern={plant.pattern}
          colors={PLANT_COLORS.get(plant.slug)!}
          className="h-20 w-auto shrink-0"
        />
        <div className="min-w-0 space-y-0.5">
          <h3 className="font-display text-lg leading-tight font-semibold">{plant.name[locale]}</h3>
          <p className="text-sm text-muted italic">{plant.scientific}</p>
        </div>
      </div>
      <dl className="grid grid-cols-[1.25rem_1fr] items-start gap-x-2 gap-y-1.5 text-sm">
        <dt>
          <Sun className="mt-0.5 size-4 text-muted" aria-label={t('care.light')} />
        </dt>
        <dd>{t(`light.${plant.light}`)}</dd>
        <dt>
          <Droplets className="mt-0.5 size-4 text-muted" aria-label={t('care.water')} />
        </dt>
        <dd>{plant.water[locale]}</dd>
        <dt>
          <Wind className="mt-0.5 size-4 text-muted" aria-label={t('care.humidity')} />
        </dt>
        <dd>{t(`humidity.${plant.humidity}`)}</dd>
        <dt>
          <FlaskRound className="mt-0.5 size-4 text-muted" aria-label={t('care.terrarium')} />
        </dt>
        <dd>{t(`terrarium.${plant.terrarium}`)}</dd>
      </dl>
      <p className="text-sm text-muted">
        {plant.fact[locale]}{' '}
        <a
          href={plant.source}
          className="inline-flex items-center gap-0.5 whitespace-nowrap text-fg underline-offset-2 hover:underline"
          rel="noopener noreferrer"
          target="_blank"
        >
          {t('source')}
          <ExternalLink className="size-3" aria-hidden />
        </a>
      </p>
      <Link
        href={leafLabHref(plant.slug)}
        className="mt-auto inline-flex items-center gap-1 self-start rounded-full border border-border px-3 py-1 text-sm hover:border-accent hover:text-accent"
      >
        {t('whyColor')} <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </li>
  );
}

export function PlantCards() {
  const locale = useLocale() as 'vi' | 'en';
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {PLANTS.map((p) => (
        <PlantCard key={p.slug} plant={p} locale={locale} />
      ))}
    </ul>
  );
}
