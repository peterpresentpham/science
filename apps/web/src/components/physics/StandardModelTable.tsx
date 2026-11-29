import { PARTICLES } from '@science/physics';
import { useTranslations } from 'next-intl';

import { kindColor } from '@/lib/physics';

import { ParticleTile } from './ParticleTile';

const ROMAN = ['I', 'II', 'III'];

/**
 * Bảng Mô hình Chuẩn kiểu "bảng tuần hoàn của vật lý hạt": 3 cột thế hệ fermion, cột boson chuẩn,
 * cột Higgs. Hàng 1–2 là quark, hàng 3–4 là lepton. Vị trí từng hạt nằm trong dữ liệu (`grid`).
 */
export function StandardModelTable() {
  const t = useTranslations('physics.sm');
  const legend = (['quark', 'lepton', 'gauge', 'scalar'] as const).map(
    (k) => [k, t(`kind.${k}`)] as const
  );
  return (
    <figure className="space-y-4">
      <div className="overflow-x-auto pb-2">
        <div className="sm-grid grid min-w-[34rem] grid-cols-[auto_repeat(5,minmax(0,1fr))] gap-2 sm:gap-3">
          {/* Tiêu đề cột */}
          <span />
          {ROMAN.map((r, i) => (
            <span key={r} className="text-center font-mono text-xs text-muted">
              {t('generation', { n: r })}
              <span className="sr-only"> {i + 1}</span>
            </span>
          ))}
          <span />
          <span />
          {/* Nhãn hàng */}
          {[1, 2, 3, 4].map((row) => (
            <span
              key={row}
              className="flex rotate-180 items-center justify-end pr-1 font-mono text-[0.65rem] text-muted [writing-mode:vertical-rl] sm:text-xs"
              style={{ gridColumn: 1, gridRow: row + 1 }}
            >
              {t(`row.${row}`)}
            </span>
          ))}
          {PARTICLES.map((p) => (
            <div
              key={p.slug}
              data-feels={p.feels.join(' ')}
              data-carries={p.carries}
              style={{ gridColumn: p.grid.col + 1, gridRow: p.grid.row + 1 }}
            >
              <ParticleTile p={p} />
            </div>
          ))}
        </div>
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        {legend.map(([k, label]) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span
              className="size-3 rounded-sm"
              style={{ backgroundColor: kindColor(k) }}
              aria-hidden
            />
            {label}
          </span>
        ))}
        <span className="text-muted">{t('legendNote')}</span>
      </figcaption>
    </figure>
  );
}
