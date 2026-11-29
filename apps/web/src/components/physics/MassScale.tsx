import { PARTICLES } from '@science/physics';
import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { formatMass, kindColor, particleHref } from '@/lib/physics';

/** Thang log từ 0,1 eV tới 1 TeV: 13 bậc độ lớn, đủ chứa từ neutrino tới quark đỉnh. */
const LOG_MIN = -1;
const LOG_MAX = 12;

/** Khối lượng các hạt trên thang logarit (mỗi vạch là gấp 10 lần). Hạt không khối lượng ở cuối. */
export function MassScale() {
  const t = useTranslations('physics.sm');
  const locale = useLocale();
  const l = locale === 'vi' ? 'vi' : 'en';
  const massive = [...PARTICLES].filter((p) => p.mass.ev > 0).sort((a, b) => a.mass.ev - b.mass.ev);
  const massless = PARTICLES.filter((p) => p.mass.ev === 0);
  const pct = (ev: number) => ((Math.log10(ev) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;
  return (
    <div className="space-y-3">
      <ul className="space-y-1.5">
        {massive.map((p) => (
          <li
            key={p.slug}
            className="grid grid-cols-[7rem_1fr] items-center gap-3 text-sm sm:grid-cols-[10rem_1fr]"
          >
            <Link href={particleHref(p.slug)} className="truncate hover:underline">
              <span className="font-mono">{p.symbol}</span> {p.name[l]}
            </Link>
            <span className="relative flex h-5 items-center">
              <span
                className="h-2.5 rounded-full"
                style={{
                  width: `${Math.max(pct(p.mass.ev), 1)}%`,
                  backgroundColor: kindColor(p.kind),
                  opacity: p.mass.upperLimit ? 0.45 : 1,
                }}
              />
              <span className="tabular ml-2 font-mono text-xs whitespace-nowrap text-muted">
                {formatMass(p.mass, locale)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">
        {t('massAxis')}{' '}
        {t('massless', {
          list: massless.map((p) => p.name[l]).join(', '),
        })}
      </p>
    </div>
  );
}
