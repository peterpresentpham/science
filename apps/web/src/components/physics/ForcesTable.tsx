import { FORCES, PARTICLE_BY_SLUG } from '@science/physics';
import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { particleHref, pow10 } from '@/lib/physics';

const range = (m: number) => (m === Infinity ? null : pow10(Math.round(Math.log10(m))));

/** Bốn lực cơ bản: hạt truyền lực, độ mạnh tương đối, tầm tác dụng, vai trò. */
export function ForcesTable() {
  const t = useTranslations('physics.forces');
  const locale = useLocale();
  const l = locale === 'vi' ? 'vi' : 'en';
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {FORCES.map((f) => (
        <li
          key={f.id}
          className="space-y-2 rounded-2xl border border-border bg-surface p-4 shadow-card"
        >
          <h3 className="font-display text-lg font-semibold">{f.name[l]}</h3>
          <dl className="grid grid-cols-3 gap-2 text-sm">
            <div>
              <dt className="text-xs text-muted">{t('carrier')}</dt>
              <dd>
                {f.carriers.length === 0
                  ? t('graviton')
                  : f.carriers.map((s, i) => {
                      const p = PARTICLE_BY_SLUG.get(s)!;
                      return (
                        <span key={s}>
                          {i > 0 && ', '}
                          <Link href={particleHref(s)} className="underline underline-offset-2">
                            {p.name[l]}
                          </Link>
                        </span>
                      );
                    })}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{t('strength')}</dt>
              <dd className="tabular font-mono">{pow10(f.log10Strength)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{t('range')}</dt>
              <dd className="tabular font-mono">
                {range(f.rangeM) ? `~${range(f.rangeM)} m` : t('infinite')}
              </dd>
            </div>
          </dl>
          <p className="text-sm text-muted">{f.role[l]}</p>
        </li>
      ))}
    </ul>
  );
}
