import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { pow10 } from '@/lib/physics';

/**
 * Thang kích thước: đi từ tế bào xuống quark, mỗi bậc nối tới phần tương ứng của site.
 * Đây là "sợi chỉ" nối các mảng: sinh học ở tế bào và vi khuẩn, hoá học tới nguyên tử, vật lý hạt
 * đi tiếp vào bên trong.
 */
const RUNGS = [
  { id: 'cell', exp: -5, href: '/biology/immunity', domain: 'biology' },
  { id: 'bacterium', exp: -6, href: '/biology/immunity', domain: 'biology' },
  { id: 'virus', exp: -7, href: '/biology', domain: 'biology' },
  { id: 'molecule', exp: -9, href: '/chemistry/compound', domain: 'chemistry' },
  { id: 'atom', exp: -10, href: '/chemistry', domain: 'chemistry' },
  { id: 'nucleus', exp: -14, href: '/chemistry/element/c', domain: 'chemistry' },
  { id: 'nucleon', exp: -15, href: '/physics/particle/up', domain: 'physics' },
  { id: 'quark', exp: -18, href: '/physics/particles', domain: 'physics' },
] as const;

export type RungId = (typeof RUNGS)[number]['id'];

/** `only`: chỉ hiện các bậc này (giữ thứ tự từ lớn tới nhỏ) */
export function ScaleLadder({ only }: { only?: readonly RungId[] }) {
  const t = useTranslations('scale');
  const rungs = only ? RUNGS.filter((r) => only.includes(r.id)) : RUNGS;
  return (
    <ol className="relative space-y-2 border-l-2 border-dashed border-border pl-5">
      {rungs.map((r, i) => (
        <li key={r.id} data-domain={r.domain} className="relative">
          <span
            aria-hidden
            className="absolute top-4 -left-[1.72rem] size-3 rounded-full border-2 border-bg bg-accent"
            style={{ transform: `scale(${1 - (i / rungs.length) * 0.7})` }}
          />
          <Link
            href={r.href}
            className="group grid grid-cols-[5.5rem_1fr] items-baseline gap-3 rounded-2xl px-3 py-2.5 outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[7rem_1fr]"
          >
            <span className="tabular font-mono text-sm text-accent">
              {r.id === 'quark' ? '< ' : '~'}
              {pow10(r.exp)} m
            </span>
            <span>
              <span className="font-medium group-hover:underline">{t(`${r.id}.name`)}</span>
              <span className="block text-sm text-muted">{t(`${r.id}.desc`)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
