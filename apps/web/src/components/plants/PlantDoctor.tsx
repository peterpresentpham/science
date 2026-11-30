'use client';

import { RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
  type ClueGroup,
  diagnosePlant,
  PLANT_CLUE_IDS,
  PLANT_CLUES,
  type PlantClue,
} from '@/lib/plants';
import { useUrlParam } from '@/lib/url-state';

const GROUPS = Object.keys(PLANT_CLUES) as ClueGroup[];

/** Chọn dấu hiệu → các nguyên nhân thường gặp, vì sao nghi và việc nên thử. Lưu ở `?clues=a,b`. */
export function PlantDoctor() {
  const t = useTranslations('plants.care.doctor');
  const [param, setParam] = useUrlParam('clues');
  const raw = param?.split(',') ?? [];
  const picked = PLANT_CLUE_IDS.filter((c) => raw.includes(c));
  const results = diagnosePlant(picked).slice(0, 3);
  const toggle = (c: PlantClue) => {
    const next = picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c];
    setParam(next.length ? next.join(',') : null);
  };
  return (
    <section
      aria-label={t('title')}
      className="hud-frame grid gap-6 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6 lg:grid-cols-2"
    >
      <div className="space-y-4">
        {GROUPS.map((g) => (
          <fieldset key={g} className="space-y-2">
            <legend className="hud-label text-muted">{t(`group.${g}`)}</legend>
            {(Object.keys(PLANT_CLUES[g]) as PlantClue[]).map((c) => (
              <label key={c} className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={picked.includes(c)}
                  onChange={() => toggle(c)}
                  className="mt-1 accent-[var(--accent)]"
                />
                {t(`clue.${c}`)}
              </label>
            ))}
          </fieldset>
        ))}
        {picked.length > 0 && (
          <button
            type="button"
            onClick={() => setParam(null)}
            className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-3.5" aria-hidden /> {t('reset')}
          </button>
        )}
      </div>
      <div className="space-y-3" aria-live="polite">
        <h3 className="font-display text-xl font-semibold">{t('results')}</h3>
        {results.length === 0 && (
          <p className="text-muted">{t(picked.length ? 'unclear' : 'empty')}</p>
        )}
        <ol className="space-y-3">
          {results.map((r) => (
            <li key={r.cause} className="space-y-1 rounded-2xl border border-border bg-bg p-4">
              <p className="font-display text-lg font-semibold">{t(`cause.${r.cause}.name`)}</p>
              <p className="text-sm">{t(`cause.${r.cause}.why`)}</p>
              <p className="text-sm">
                <strong>{t('try')}</strong> {t(`cause.${r.cause}.fix`)}
              </p>
              <p className="text-xs text-muted">
                {t('because', { clues: r.support.map((c) => t(`clue.${c}`)).join('; ') })}
              </p>
            </li>
          ))}
        </ol>
        <p className="text-xs text-muted">{t('note')}</p>
      </div>
    </section>
  );
}
