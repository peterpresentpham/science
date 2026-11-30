'use client';

import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useMemo, useState } from 'react';

import {
  type Branch,
  branchColor,
  CELL_BY_SLUG,
  IMMUNE_CELLS,
  isStem,
  type Lineage,
  LINEAGE_EDGES,
  type LineageNodeId,
  lineagePath,
  type Site,
  STEM_NODES,
} from '@/lib/bio';
import { cn } from '@/lib/format';
import { setUrlParams, useUrlParam } from '@/lib/url-state';

import { CellCard } from './CellCards';
import { CellGlyph } from './CellGlyph';

/* ---------- Bố cục cây (cột = bậc biệt hoá, hàng = thứ tự đọc) ---------- */

const COL_X = [56, 236, 470, 700] as const;
const ROW_H = 42;
const TOP = 34;
const W = 860;

const POS: Record<string, readonly [col: number, row: number]> = {
  hsc: [0, 5.4],
  'myeloid-progenitor': [1, 3],
  'lymphoid-progenitor': [1, 8.5],
  'red-cells': [2, 0],
  neutrophil: [2, 1],
  eosinophil: [2, 2],
  basophil: [2, 3],
  'mast-cell': [2, 4],
  monocyte: [2, 5],
  'dendritic-cell': [2, 6],
  'nk-cell': [2, 7],
  'helper-t': [2, 8],
  'cytotoxic-t': [2, 9],
  'b-cell': [2, 10],
  macrophage: [3, 5],
  'memory-cell': [3, 9.2],
  'plasma-cell': [3, 10.6],
};
const H = TOP + 10.6 * ROW_H + 30;
const xy = (id: string): [number, number] => {
  const [c, r] = POS[id]!;
  return [COL_X[c]!, TOP + r * ROW_H];
};

/** Màu của nút: theo lớp phòng thủ; nút gốc và tiền thân dùng màu chữ phụ */
function nodeColor(id: LineageNodeId) {
  const cell = CELL_BY_SLUG.get(id);
  return cell ? branchColor(cell.branch) : 'var(--muted)';
}

const SITE_SHOWN: Partial<Record<Site, true>> = { thymus: true, tissue: true, activation: true };

function LineageTree({
  selected,
  onSelect,
}: {
  selected: LineageNodeId;
  onSelect: (id: LineageNodeId) => void;
}) {
  const t = useTranslations('biology');
  const locale = useLocale() as 'vi' | 'en';
  const path = useMemo(() => new Set(lineagePath(selected)), [selected]);
  const onPath = (from: string, to: string) => path.has(from) && path.has(to);
  const name = (id: string) =>
    isStem(id)
      ? STEM_NODES.find((n) => n.id === id)!.name[locale]
      : CELL_BY_SLUG.get(id)!.name[locale];

  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full min-w-[40rem]"
        role="group"
        aria-label={t('cells.treeAria')}
      >
        {/* Nền hai dòng */}
        {(['myeloid', 'lymphoid'] as Lineage[]).map((l) => {
          const [y0, y1] = l === 'myeloid' ? [-0.5, 6.5] : [6.5, 11.1];
          return (
            <g key={l}>
              <rect
                x={COL_X[1] - 34}
                y={TOP + y0 * ROW_H}
                width={W - COL_X[1] + 30}
                height={(y1 - y0) * ROW_H}
                rx={14}
                style={{
                  fill: l === 'myeloid' ? 'var(--surface-2)' : 'transparent',
                  stroke: 'var(--border)',
                  strokeDasharray: '4 4',
                }}
              />
              <text
                x={W - 8}
                y={TOP + y0 * ROW_H + 16}
                textAnchor="end"
                className="hud-label"
                style={{ fontSize: 11, fill: 'var(--muted)' }}
              >
                {t(`lineage.${l}`)}
              </text>
            </g>
          );
        })}

        {LINEAGE_EDGES.map((e) => {
          const [x1, y1] = xy(e.from);
          const [x2, y2] = xy(e.to);
          const hot = !e.secondary && onPath(e.from, e.to);
          const mx = (x1 + x2) / 2;
          const d = `M${x1 + 18} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2 - 18} ${y2}`;
          return (
            <g key={`${e.from}-${e.to}`}>
              <path
                d={d}
                className="bio-mv"
                style={{
                  fill: 'none',
                  stroke: hot ? 'var(--accent)' : 'var(--border)',
                  strokeWidth: hot ? 2.5 : 1.5,
                  strokeDasharray: e.secondary ? '4 4' : undefined,
                }}
              />
              {SITE_SHOWN[e.site] && !e.secondary && (
                <text
                  x={x2 - 30}
                  y={y2 - 7}
                  textAnchor="end"
                  style={{ fontSize: 10, fill: hot ? 'var(--accent)' : 'var(--muted)' }}
                >
                  {t(`cells.site.${e.site}`)}
                </text>
              )}
            </g>
          );
        })}

        {Object.keys(POS).map((id) => {
          const [x, y] = xy(id);
          const stem = isStem(id);
          const context = stem && STEM_NODES.find((n) => n.id === id)!.context;
          const isSel = id === selected;
          const dim = !path.has(id) && !isSel;
          return (
            <g
              key={id}
              role="button"
              tabIndex={0}
              aria-pressed={isSel}
              aria-label={name(id)}
              onClick={() => onSelect(id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(id);
                }
              }}
              className="group cursor-pointer outline-none"
              style={{ opacity: dim ? 0.72 : 1 }}
            >
              <circle
                cx={x}
                cy={y}
                r={20}
                className="group-focus-visible:stroke-[var(--ring)]"
                style={{
                  fill: 'var(--bg)',
                  stroke: isSel ? 'var(--accent)' : 'transparent',
                  strokeWidth: 2.5,
                }}
              />
              {stem ? (
                <circle
                  cx={x}
                  cy={y}
                  r={13}
                  style={{
                    fill: context
                      ? 'color-mix(in oklch, var(--bio-blood) 40%, transparent)'
                      : 'var(--surface-2)',
                    stroke: context ? 'var(--bio-blood)' : 'var(--muted)',
                    strokeWidth: 1.8,
                    strokeDasharray: context ? '3 3' : undefined,
                  }}
                />
              ) : (
                <g transform={`translate(${x} ${y}) scale(0.3)`}>
                  <CellGlyph slug={id} color={nodeColor(id)} />
                </g>
              )}
              <text
                x={x + 26}
                y={y + 4}
                style={{
                  fontSize: 13,
                  fill: context ? 'var(--muted)' : 'var(--fg)',
                  fontWeight: isSel ? 600 : 400,
                }}
              >
                {name(id)}
              </text>
              {/* Vùng bấm lớn hơn hình */}
              <rect x={x - 22} y={y - 21} width={170} height={42} style={{ fill: 'transparent' }} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function StemPanel({ id }: { id: LineageNodeId }) {
  const t = useTranslations('biology');
  const locale = useLocale() as 'vi' | 'en';
  const node = STEM_NODES.find((n) => n.id === id)!;
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-4 shadow-card">
      <p className="hud-label text-muted">
        {node.context
          ? t('cells.context')
          : node.lineage
            ? t(`lineage.${node.lineage}`)
            : t('cells.root')}
      </p>
      <h3 className="font-display text-lg font-semibold">{node.name[locale]}</h3>
      <p>{node.note[locale]}</p>
    </div>
  );
}

type BranchFilter = Branch | 'all';
type LineageFilter = Lineage | 'all';
type WhereFilter = 'all' | 'blood' | 'tissue';

function Chips<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="hud-label mr-1 text-muted">{label}</span>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Bảng tế bào: cây biệt hoá (bấm một nút để xem đường đi từ tế bào gốc và chi tiết) và lưới thẻ có
 * bộ lọc. Nút đang chọn nằm trên URL (?cell=).
 */
export function CellExplorer({ photos }: { photos: Readonly<Record<string, ReactNode>> }) {
  const t = useTranslations('biology');
  const locale = useLocale() as 'vi' | 'en';
  const [param] = useUrlParam('cell');
  const selected: LineageNodeId =
    param && (CELL_BY_SLUG.has(param) || isStem(param)) ? param : 'hsc';
  const select = (id: LineageNodeId) => setUrlParams({ cell: id === 'hsc' ? null : id });
  const [branch, setBranch] = useState<BranchFilter>('all');
  const [lineage, setLineage] = useState<LineageFilter>('all');
  const [where, setWhere] = useState<WhereFilter>('all');

  const cells = IMMUNE_CELLS.filter(
    (c) =>
      (branch === 'all' || c.branch === branch) &&
      (lineage === 'all' || c.lineage === lineage) &&
      (where === 'all' || (where === 'blood') === (c.bloodShare !== undefined))
  );
  const cell = CELL_BY_SLUG.get(selected);
  const path = lineagePath(selected);

  return (
    <div className="space-y-10">
      <section
        aria-label={t('cells.treeTitle')}
        className="hud-frame grid gap-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6 xl:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="min-w-0 space-y-2">
          <p className="text-sm text-muted">{t('cells.treeHint')}</p>
          <LineageTree selected={selected} onSelect={select} />
        </div>
        <div className="space-y-3" aria-live="polite">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-muted">
            {path.map((id, i) => (
              <li key={id} className="flex items-center gap-1">
                {i > 0 && <span aria-hidden>→</span>}
                <button
                  type="button"
                  onClick={() => select(id)}
                  className={cn(
                    'hover:text-fg hover:underline',
                    id === selected && 'font-medium text-fg'
                  )}
                >
                  {isStem(id)
                    ? STEM_NODES.find((n) => n.id === id)!.name[locale]
                    : CELL_BY_SLUG.get(id)!.name[locale]}
                </button>
              </li>
            ))}
          </ol>
          {cell ? (
            <CellCard
              key={cell.slug}
              cell={cell}
              locale={locale}
              as="div"
              media={photos[cell.slug]}
            />
          ) : (
            <StemPanel id={selected} />
          )}
        </div>
      </section>

      <section id="cells" className="scroll-mt-24 space-y-4">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('cells.gridTitle')}</h2>
          <p className="text-muted">{t('cells.gridIntro')}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Chips<BranchFilter>
            label={t('cells.filterBranch')}
            value={branch}
            onChange={setBranch}
            options={[
              { id: 'all', label: t('cells.all') },
              { id: 'innate', label: t('branch.innate.name') },
              { id: 'adaptive', label: t('branch.adaptive.name') },
            ]}
          />
          <Chips<LineageFilter>
            label={t('cells.filterLineage')}
            value={lineage}
            onChange={setLineage}
            options={[
              { id: 'all', label: t('cells.all') },
              { id: 'myeloid', label: t('lineage.myeloid') },
              { id: 'lymphoid', label: t('lineage.lymphoid') },
            ]}
          />
          <Chips<WhereFilter>
            label={t('cells.filterWhere')}
            value={where}
            onChange={setWhere}
            options={[
              { id: 'all', label: t('cells.all') },
              { id: 'blood', label: t('cells.whereBlood') },
              { id: 'tissue', label: t('cells.whereTissue') },
            ]}
          />
        </div>
        <p className="text-sm text-muted" aria-live="polite">
          {t('cells.count', { n: cells.length, total: IMMUNE_CELLS.length })}
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cells.map((c) => (
            <CellCard key={c.slug} cell={c} locale={locale} media={photos[c.slug]} />
          ))}
        </ul>
      </section>
    </div>
  );
}
