import { ExternalLink } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { type Branch, branchColor, cellAnchor, cellsByBranch, type ImmuneCell } from '@/lib/bio';
import { formatNumber } from '@/lib/format';

import { CellIcon } from './CellGlyph';

export function CellCard({
  cell,
  locale,
  as: Tag = 'li',
  media,
}: {
  cell: ImmuneCell;
  locale: 'vi' | 'en';
  /** `div` khi hiện trong khung chi tiết (không gắn id neo, tránh trùng với thẻ trong lưới) */
  as?: 'li' | 'div';
  /** Ảnh hiển vi thật, dựng sẵn ở server; vài tế bào chưa có */
  media?: ReactNode;
}) {
  const t = useTranslations('biology');
  const color = branchColor(cell.branch);
  return (
    <Tag
      id={Tag === 'li' ? cellAnchor(cell.slug) : undefined}
      className="glow-hover flex scroll-mt-24 flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card target:border-accent target:ring-2 target:ring-ring"
    >
      <div className="flex items-start gap-3">
        <CellIcon slug={cell.slug} color={color} className="size-14 shrink-0" />
        <div className="min-w-0 space-y-0.5">
          <h3 className="font-display text-lg leading-tight font-semibold">
            {cell.name[locale]}
            {cell.short && (
              <span className="ml-1.5 font-mono text-sm text-muted">{cell.short}</span>
            )}
          </h3>
          <p className="hud-label text-muted">{t(`lineage.${cell.lineage}`)}</p>
        </div>
      </div>
      {media}
      <p>{cell.role[locale]}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="text-muted">{t('cell.where')}</dt>
        <dd>{cell.where[locale]}</dd>
        {cell.sizeUm && (
          <>
            <dt className="text-muted">{t('cell.size')}</dt>
            <dd className="tabular">
              {cell.sizeUm[0] === cell.sizeUm[1]
                ? cell.sizeUm[0]
                : `${cell.sizeUm[0]}–${cell.sizeUm[1]}`}{' '}
              µm
            </dd>
          </>
        )}
        <dt className="text-muted">{t('cell.blood')}</dt>
        <dd className="tabular">
          {cell.bloodShare !== undefined
            ? t('cell.bloodValue', { share: formatNumber(cell.bloodShare, locale) })
            : t('cell.tissue')}
        </dd>
        {cell.lifespan && (
          <>
            <dt className="text-muted">{t('cell.lifespan')}</dt>
            <dd>{cell.lifespan[locale]}</dd>
          </>
        )}
      </dl>
      <p className="mt-auto border-t border-border pt-3 text-sm text-muted">
        {cell.fact[locale]}{' '}
        <a
          href={cell.source}
          className="inline-flex items-center gap-0.5 whitespace-nowrap text-fg underline-offset-2 hover:underline"
          rel="noopener noreferrer"
          target="_blank"
        >
          {t('cell.source')}
          <ExternalLink className="size-3" aria-hidden />
        </a>
      </p>
    </Tag>
  );
}

/** Thẻ các tế bào miễn dịch, chia theo hai lớp phòng thủ */
export function CellCards() {
  const t = useTranslations('biology.branch');
  const locale = useLocale() as 'vi' | 'en';
  return (
    <div className="space-y-8">
      {(['innate', 'adaptive'] as Branch[]).map((b) => (
        <div key={b} className="space-y-3">
          <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
            <span
              aria-hidden
              className="size-3 rounded-full"
              style={{ background: branchColor(b) }}
            />
            {t(`${b}.name`)}
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cellsByBranch(b).map((c) => (
              <CellCard key={c.slug} cell={c} locale={locale} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Bảng so sánh hai lớp phòng thủ */
export function BranchCompare() {
  const t = useTranslations('biology');
  const rows = [
    ['rowSpeed', 'speed'],
    ['rowTarget', 'target'],
    ['rowMemory', 'memory'],
    ['rowMembers', 'members'],
  ] as const;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-separate border-spacing-0 overflow-hidden rounded-2xl border border-border text-left">
        <thead>
          <tr>
            <th className="w-32 bg-surface-2 p-3" />
            {(['innate', 'adaptive'] as const).map((b) => (
              <th key={b} scope="col" className="bg-surface-2 p-3 font-display font-semibold">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="size-2.5 rounded-full"
                    style={{ background: branchColor(b) }}
                  />
                  {t(`branch.${b}.name`)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, key]) => (
            <tr key={key}>
              <th
                scope="row"
                className="border-t border-border p-3 align-top text-sm font-medium text-muted"
              >
                {t(`immunity.${label}`)}
              </th>
              <td className="border-t border-border p-3 align-top">{t(`branch.innate.${key}`)}</td>
              <td className="border-t border-border p-3 align-top">
                {t(`branch.adaptive.${key}`)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
