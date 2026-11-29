import { getLocale, getTranslations } from 'next-intl/server';

import { Antibody } from '@/components/biology/CellGlyph';
import { ANTIBODY_CLASSES, type AntibodyClass, branchColor } from '@/lib/bio';
import { formatNumber } from '@/lib/format';

const COLOR = branchColor('adaptive');

/** Hình dạng: đơn phân (một chữ Y), nhị phân IgA (hai chữ Y nối đuôi), ngũ phân IgM (năm chữ Y) */
function ClassGlyph({ c }: { c: AntibodyClass }) {
  // Chữ Y gốc: đuôi ở (0, 8), hai tay hướng lên. Dời để đuôi nằm ở gốc toạ độ rồi xoay.
  const y = (deg: number, k: number) => (
    <g key={k} transform={`rotate(${deg}) translate(0 -8)`}>
      <Antibody color={COLOR} />
    </g>
  );
  const membrane = c.id === 'IgD' || c.id === 'IgE';
  return (
    <svg viewBox="-24 -24 48 48" className="size-16 shrink-0" aria-hidden>
      <g transform={c.units === 1 ? 'translate(0 4) scale(1.5)' : 'scale(1.15)'}>
        {c.units === 1 && y(0, 0)}
        {c.units === 2 && [y(-90, 0), y(90, 1)]}
        {c.units === 5 && Array.from({ length: 5 }, (_, i) => y(i * 72, i))}
        {c.units > 1 && <circle r={2.2} style={{ fill: COLOR }} />}
      </g>
      {membrane && (
        <path
          d="M-18 19 Q0 13 18 19"
          style={{ fill: 'none', stroke: 'var(--muted)', strokeWidth: 2, strokeDasharray: '3 2' }}
        />
      )}
    </svg>
  );
}

/** Thẻ năm lớp kháng thể, kèm tỉ lệ trong máu và thời gian bán huỷ */
export async function AntibodyClasses() {
  const t = await getTranslations('biology.antibody.classes');
  const locale = (await getLocale()) as 'vi' | 'en';
  const share = (v: number) => (v < 0.01 ? t('tiny') : `≈ ${formatNumber(v, locale)}%`);
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {ANTIBODY_CLASSES.map((c) => (
        <li
          key={c.id}
          className="hud-frame flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card"
        >
          <div className="flex items-center gap-3">
            <ClassGlyph c={c} />
            <div>
              <h3 className="font-display text-xl font-semibold">{c.id}</h3>
              <p className="text-sm text-muted">{t(`shape.${c.units}`)}</p>
            </div>
          </div>
          <p>{c.role[locale]}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="text-muted">{t('where')}</dt>
            <dd>{c.where[locale]}</dd>
            <dt className="text-muted">{t('share')}</dt>
            <dd className="space-y-1">
              <span className="tabular">{share(c.serumShare)}</span>
              <span
                aria-hidden
                className="block h-1.5 w-full overflow-hidden rounded-full bg-surface-2"
              >
                <span
                  className="block h-full rounded-full"
                  style={{ width: `max(2px, ${c.serumShare}%)`, background: COLOR }}
                />
              </span>
            </dd>
            <dt className="text-muted">{t('halfLife')}</dt>
            <dd className="tabular">{t('days', { n: c.halfLifeDays })}</dd>
          </dl>
          <p className="mt-auto border-t border-border pt-3 text-sm text-muted">{c.fact[locale]}</p>
        </li>
      ))}
    </ul>
  );
}
