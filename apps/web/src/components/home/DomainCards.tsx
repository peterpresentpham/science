import { PARTICLES } from '@science/physics';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { MiniZodiac } from '@/components/astro/MiniZodiac';
import { CellIcon } from '@/components/biology/CellGlyph';
import { Link } from '@/i18n/navigation';
import { branchColor, IMMUNE_CELLS } from '@/lib/bio';
import { type DomainId, DOMAINS } from '@/lib/domains';
import { categoryColor, ELEMENTS } from '@/lib/elements';
import { kindColor } from '@/lib/physics';

/** Bảng tuần hoàn thu nhỏ (chỉ ô màu), dùng làm hình minh hoạ cho thẻ Hoá học */
function MiniPeriodicTable() {
  return (
    <div className="grid grid-cols-[repeat(18,minmax(0,1fr))] gap-[2px]" aria-hidden>
      {ELEMENTS.map((e) => (
        <span
          key={e.z}
          className="aspect-square rounded-[2px]"
          style={{
            gridColumn: e.grid.x,
            gridRow: e.grid.y,
            backgroundColor: categoryColor(e.category),
          }}
        />
      ))}
    </div>
  );
}

/** Bảng Mô hình Chuẩn thu nhỏ, dùng làm hình minh hoạ cho thẻ Vật lý */
function MiniStandardModel() {
  return (
    <div className="mx-auto grid w-3/4 grid-cols-5 gap-1.5" aria-hidden>
      {PARTICLES.map((p) => (
        <span
          key={p.slug}
          className="flex aspect-square items-center justify-center rounded-md font-display text-sm font-semibold text-white sm:text-base dark:text-bg"
          style={{
            gridColumn: p.grid.col,
            gridRow: p.grid.row,
            backgroundColor: kindColor(p.kind),
          }}
        >
          {p.symbol.replace(/[⁰⁻±]/g, '')}
        </span>
      ))}
    </div>
  );
}

/** Các tế bào miễn dịch, dùng làm hình minh hoạ cho thẻ Sinh học */
function MiniCells() {
  return (
    <div
      className="mx-auto grid w-11/12 grid-cols-5 place-items-center gap-1 sm:grid-cols-7"
      aria-hidden
    >
      {IMMUNE_CELLS.map((c, i) => (
        <CellIcon
          key={c.slug}
          slug={c.slug}
          color={branchColor(c.branch)}
          // Màn hẹp (5 cột) hiện đủ 2 hàng = 10 tế bào
          className={i >= 10 ? 'hidden size-11 sm:block' : 'size-11'}
        />
      ))}
    </div>
  );
}

const ART: Record<DomainId, () => React.JSX.Element> = {
  chemistry: MiniPeriodicTable,
  physics: MiniStandardModel,
  biology: MiniCells,
  astronomy: MiniZodiac,
};

/** Thẻ lớn cho từng mảng khoa học: hình minh hoạ, giới thiệu, và các trang của mảng. */
export function DomainCards() {
  const t = useTranslations('domains');
  const tn = useTranslations('nav');
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {DOMAINS.map((d, index) => {
        const Art = ART[d.id];
        return (
          <li
            key={d.id}
            data-domain={d.id}
            className="glow-hover hud-frame flex flex-col rounded-3xl border border-border bg-surface shadow-card"
          >
            <Link
              href={d.href}
              className="group block space-y-4 p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:p-6"
            >
              <div className="relative flex h-44 items-center overflow-hidden rounded-2xl border border-border bg-bg [background-image:radial-gradient(circle_at_50%_120%,color-mix(in_oklch,var(--accent)_22%,transparent),transparent_70%)] p-4 pt-7">
                <span className="hud-label absolute top-2 left-3 text-muted">
                  {String(index + 1).padStart(2, '0')} · {d.id}
                </span>
                <div className="w-full">
                  <Art />
                </div>
              </div>
              <div className="space-y-1">
                <p className="hud-label text-accent">{t(`${d.id}.eyebrow`)}</p>
                <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
                  {t(`${d.id}.name`)}
                  <ArrowRight className="size-5 transition group-hover:translate-x-1" aria-hidden />
                </h2>
                <p className="text-muted">{t(`${d.id}.blurb`)}</p>
              </div>
            </Link>
            <ul className="mt-auto flex flex-wrap gap-1.5 border-t border-border px-5 py-3 sm:px-6">
              {d.nav
                .filter((i) => i.href !== d.href)
                .map((i) => (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      className="inline-block rounded-full border border-border px-3 py-1 text-sm transition hover:border-accent hover:text-accent hover:shadow-[0_0_14px_-4px_var(--accent)]"
                    >
                      {tn(i.key)}
                    </Link>
                  </li>
                ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
