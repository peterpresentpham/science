import type { Particle } from '@science/physics';
import { fractionText } from '@science/physics';
import { useLocale } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/format';
import { formatMass, kindColor, particleHref } from '@/lib/physics';

/** Một ô trên bảng Mô hình Chuẩn: khối lượng, điện tích, spin ở góc; ký hiệu lớn ở giữa. */
export function ParticleTile({ p, className }: { p: Particle; className?: string }) {
  const locale = useLocale();
  const l = locale === 'vi' ? 'vi' : 'en';
  const color = kindColor(p.kind);
  return (
    <Link
      href={particleHref(p.slug)}
      aria-label={`${p.name[l]} (${p.symbol})`}
      className={cn(
        'sm-tile group relative flex aspect-square min-w-0 flex-col rounded-2xl border p-2 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-2.5',
        className
      )}
      style={{ '--c': color } as React.CSSProperties}
    >
      <span className="tabular font-mono text-[0.6rem] leading-tight text-muted sm:text-[0.68rem]">
        {formatMass(p.mass, locale)}
      </span>
      <span className="tabular font-mono text-[0.6rem] leading-tight text-muted sm:text-[0.68rem]">
        {fractionText(p.charge, true)} · {fractionText(p.spin)}
      </span>
      <span
        className="mt-auto text-center font-display text-2xl leading-none font-semibold sm:text-4xl"
        style={{ color: `color-mix(in oklch, ${color} 70%, var(--fg))` }}
      >
        {p.symbol}
      </span>
      <span className="mt-auto truncate pt-1 text-center text-[0.65rem] leading-tight sm:text-xs">
        {p.name[l]}
      </span>
    </Link>
  );
}
