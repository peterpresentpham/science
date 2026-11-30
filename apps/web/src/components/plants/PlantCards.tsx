import {
  ArrowRight,
  Droplets,
  ExternalLink,
  FlaskRound,
  Layers,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { PhotoCredit, PhotoLink } from '@/components/ui/Photo';
import { Link } from '@/i18n/navigation';
import { getPhoto } from '@/lib/photos';
import { leafLabHref, type Plant, plantAnchor, PLANTS } from '@/lib/plants';

import { PlantFilter } from './PlantFilter';

function PlantCard({ plant, locale }: { plant: Plant; locale: 'vi' | 'en' }) {
  const t = useTranslations('plants');
  const photo = getPhoto('plants', plant.slug);
  return (
    <li
      id={plantAnchor(plant.slug)}
      className="glow-hover flex scroll-mt-24 flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card target:border-accent target:ring-2 target:ring-ring"
    >
      <figure className="space-y-1">
        <PhotoLink
          photo={photo}
          alt={plant.name[locale]}
          sizes="(min-width: 1024px) 22rem, (min-width: 640px) 50vw, 100vw"
          className="aspect-[4/3] h-auto w-full object-cover"
        />
        <figcaption className="text-xs text-muted">
          {photo.note && <span className="block text-fg">{photo.note[locale]}</span>}
          <PhotoCredit photo={photo} />
        </figcaption>
      </figure>
      <div className="space-y-0.5">
        <h3 className="font-display text-lg leading-tight font-semibold">{plant.name[locale]}</h3>
        <p className="text-sm text-muted italic">{plant.scientific}</p>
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
          <Thermometer className="mt-0.5 size-4 text-muted" aria-label={t('care.temperature')} />
        </dt>
        <dd>{t('minTemp', { c: plant.minTempC })}</dd>
        <dt>
          <Layers className="mt-0.5 size-4 text-muted" aria-label={t('care.soil')} />
        </dt>
        <dd>{t(`soil.${plant.soil}`)}</dd>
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
    <PlantFilter
      items={PLANTS.map((p) => ({
        slug: p.slug,
        light: p.light,
        dryness: p.dryness,
        terrarium: p.terrarium,
        card: <PlantCard key={p.slug} plant={p} locale={locale} />,
      }))}
    />
  );
}
