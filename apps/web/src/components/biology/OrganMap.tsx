'use client';

import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import {
  branchColor,
  CELL_BY_SLUG,
  cellHref,
  ORGAN_BY_ID,
  ORGAN_KINDS,
  type OrganKind,
  ORGANS,
} from '@/lib/bio';
import { cn } from '@/lib/format';
import { useUrlParam } from '@/lib/url-state';

const ADAPTIVE = branchColor('adaptive');
const INNATE = branchColor('innate');
const KIND_COLOR: Record<OrganKind, string> = {
  primary: ADAPTIVE,
  secondary: ADAPTIVE,
  barrier: INNATE,
};

/** Hình dấu theo loại cơ quan để không chỉ dựa vào màu: tròn đặc, vòng tròn, hình vuông */
function Marker({ kind, x, y, on }: { kind: OrganKind; x: number; y: number; on: boolean }) {
  const s = on ? 1.5 : 1;
  const c = KIND_COLOR[kind];
  if (kind === 'barrier')
    return (
      <rect
        x={x - 5 * s}
        y={y - 5 * s}
        width={10 * s}
        height={10 * s}
        rx={2}
        className="bio-mv"
        style={{ fill: c, stroke: 'var(--surface)', strokeWidth: 2 }}
      />
    );
  return (
    <circle
      cx={x}
      cy={y}
      r={(kind === 'primary' ? 6 : 5) * s}
      className="bio-mv"
      style={{
        fill: kind === 'primary' ? c : 'var(--surface)',
        stroke: kind === 'primary' ? 'var(--surface)' : c,
        strokeWidth: kind === 'primary' ? 2 : 2.5,
      }}
    />
  );
}

function Body() {
  const limb = (d: string, w: number) => (
    <>
      <path
        d={d}
        style={{
          fill: 'none',
          stroke: 'var(--border)',
          strokeWidth: w + 3,
          strokeLinecap: 'round',
        }}
      />
      <path
        d={d}
        style={{
          fill: 'none',
          stroke: 'var(--bio-tissue)',
          strokeWidth: w,
          strokeLinecap: 'round',
        }}
      />
    </>
  );
  return (
    <g>
      {limb('M64 96 Q48 160 40 250', 18)}
      {limb('M136 96 Q152 160 160 250', 18)}
      {limb('M84 250 L80 402', 26)}
      {limb('M116 250 L120 402', 26)}
      <path
        d="M90 64 L90 82 Q62 84 58 100 L66 170 Q70 210 68 258 Q100 272 132 258 Q130 210 134 170 L142 100 Q138 84 110 82 L110 64 Z"
        style={{ fill: 'var(--bio-tissue)', stroke: 'var(--border)', strokeWidth: 1.5 }}
      />
      <ellipse
        cx={100}
        cy={38}
        rx={23}
        ry={28}
        style={{ fill: 'var(--bio-tissue)', stroke: 'var(--border)', strokeWidth: 1.5 }}
      />
      {/* Mạch bạch huyết chính: các hạch đổ về ống ngực rồi về tĩnh mạch dưới đòn */}
      <path
        d="M100 246 L100 190 Q99 140 96 96 M88 78 L96 96 M112 78 L104 92 M70 112 Q84 104 96 98 M130 112 Q114 104 100 100 M84 246 Q92 236 100 220 M116 246 Q108 236 100 220 M108 178 L100 182"
        style={{ fill: 'none', stroke: ADAPTIVE, strokeWidth: 1, opacity: 0.45 }}
      />
      {/* Tuyến ức (hai thuỳ) và lách: vẽ hình để dễ nhận */}
      <path
        d="M100 98 Q90 98 92 112 Q96 118 100 112 Q104 118 108 112 Q110 98 100 98 Z"
        style={{ fill: `color-mix(in oklch, ${ADAPTIVE} 22%, transparent)` }}
      />
      <ellipse
        cx={124}
        cy={160}
        rx={9}
        ry={13}
        transform="rotate(-20 124 160)"
        style={{ fill: `color-mix(in oklch, ${ADAPTIVE} 22%, transparent)` }}
      />
      {/* Xương đùi (tuỷ xương) */}
      {[84, 116].map((bx) => (
        <line
          key={bx}
          x1={bx}
          x2={bx === 84 ? 82 : 118}
          y1={266}
          y2={340}
          style={{ stroke: 'var(--muted)', strokeWidth: 5, strokeLinecap: 'round', opacity: 0.35 }}
        />
      ))}
    </g>
  );
}

/**
 * Bản đồ cơ quan miễn dịch: tuỷ xương và tuyến ức (nơi tế bào sinh ra và "đi học"), hạch bạch huyết,
 * lách, amidan, ruột (nơi tế bào gặp mầm bệnh), da (hàng rào). Cơ quan đang chọn nằm trên URL.
 */
export function OrganMap() {
  const t = useTranslations('biology.organs');
  const locale = useLocale() as 'vi' | 'en';
  const [param, setParam] = useUrlParam('organ');
  const organ = ORGAN_BY_ID.get(param ?? '') ?? ORGANS[0]!;
  const pick = (id: string) => setParam(id === ORGANS[0]!.id ? null : id);

  return (
    <section
      aria-label={t('title')}
      className="hud-frame grid gap-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]"
    >
      <div className="flex justify-center rounded-2xl border border-border bg-bg p-2">
        <svg
          viewBox="0 0 200 420"
          className="h-auto w-full max-w-[14rem]"
          role="img"
          aria-label={t('mapAria')}
        >
          <Body />
          {ORGANS.map((o) =>
            o.at.map(([x, y], i) => (
              <g
                key={`${o.id}${i}`}
                className="cursor-pointer"
                onClick={() => pick(o.id)}
                style={{ opacity: o.id === organ.id ? 1 : 0.75 }}
              >
                <circle cx={x} cy={y} r={13} style={{ fill: 'transparent' }} />
                <Marker kind={o.kind} x={x} y={y} on={o.id === organ.id} />
              </g>
            ))
          )}
        </svg>
      </div>

      <div className="min-w-0 space-y-4">
        {ORGAN_KINDS.map((k) => (
          <div key={k} className="space-y-1.5">
            <p className="hud-label flex items-center gap-1.5 text-muted">
              <svg viewBox="-8 -8 16 16" className="size-3.5" aria-hidden>
                <Marker kind={k} x={0} y={0} on={false} />
              </svg>
              {t(`kind.${k}`)}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ORGANS.filter((o) => o.kind === k).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={o.id === organ.id}
                  onClick={() => pick(o.id)}
                  className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
                >
                  {t(`${o.id}.name`)}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div
          aria-live="polite"
          className={cn('space-y-2 rounded-2xl border border-border bg-bg p-4')}
        >
          <h3 className="font-display text-xl font-semibold">{t(`${organ.id}.name`)}</h3>
          <p className="hud-label text-muted">{t(`kind.${organ.kind}`)}</p>
          <p>{t(`${organ.id}.text`)}</p>
          <p className="text-sm text-muted">{t(`${organ.id}.fact`)}</p>
          <div className="space-y-1.5 pt-1">
            <p className="hud-label text-muted">{t('cellsHere')}</p>
            <ul className="flex flex-wrap gap-1.5">
              {organ.cells.map((slug) => (
                <li key={slug}>
                  <Link
                    href={cellHref(slug)}
                    className="inline-block rounded-full border border-border px-2.5 py-0.5 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {CELL_BY_SLUG.get(slug)?.name[locale] ?? slug}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
