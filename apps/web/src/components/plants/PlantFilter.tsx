'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import type { Plant } from '@/lib/plants';
import { setUrlParams, useUrlParam } from '@/lib/url-state';

const OPTIONS = {
  light: ['low', 'medium', 'bright', 'sun'],
  dryness: ['moist', 'topsoil', 'dry'],
  terrarium: ['closed', 'open', 'none'],
} as const;
type Key = keyof typeof OPTIONS;
const KEYS = Object.keys(OPTIONS) as Key[];

export type PlantItem = Pick<Plant, 'slug' | Key> & { card: ReactNode };

/**
 * Lọc thư viện cây theo chỗ đặt, cách tưới và loại bình. Bộ lọc nằm trên URL. Thẻ cây (kèm ảnh và ghi
 * công) dựng sẵn ở server.
 */
export function PlantFilter({ items }: { items: readonly PlantItem[] }) {
  const t = useTranslations('plants');
  const [light] = useUrlParam('light');
  const [dryness] = useUrlParam('dryness');
  const [terrarium] = useUrlParam('terrarium');
  const params = { light, dryness, terrarium };
  const picked = (k: Key) => OPTIONS[k].find((o) => o === params[k]) ?? null;
  const shown = items.filter((p) => KEYS.every((k) => !picked(k) || p[k] === picked(k)));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-3">
        {KEYS.map((k) => (
          <label key={k} className="space-y-1 text-sm">
            <span className="hud-label block text-muted">{t(`filter.${k}`)}</span>
            <select
              value={picked(k) ?? ''}
              onChange={(e) => setUrlParams({ [k]: e.target.value || null })}
              className="w-full rounded-lg border border-border bg-bg px-2 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">{t('filter.all')}</option>
              {OPTIONS[k].map((o) => (
                <option key={o} value={o}>
                  {t(`${k}.${o}`)}
                </option>
              ))}
            </select>
          </label>
        ))}
        <p className="flex flex-wrap items-center gap-3 text-sm sm:col-span-3" aria-live="polite">
          {t('filter.count', { n: shown.length, total: items.length })}
          {KEYS.some(picked) && (
            <button
              type="button"
              onClick={() => setUrlParams({ light: null, dryness: null, terrarium: null })}
              className="rounded-full border border-border px-3 py-0.5 outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t('filter.clear')}
            </button>
          )}
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{shown.map((p) => p.card)}</ul>
    </div>
  );
}
