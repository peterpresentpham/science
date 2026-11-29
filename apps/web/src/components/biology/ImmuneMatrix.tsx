'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import {
  CELL_BY_SLUG,
  cellHref,
  DISORDERS,
  IMMUNE_TARGETS,
  immuneOutcome,
  type ImmuneTarget,
  RESPONSE_LEVELS,
  type ResponseLevel,
} from '@/lib/bio';
import { cn } from '@/lib/format';
import { useUrlParam } from '@/lib/url-state';

const isTarget = (v: string | null): v is ImmuneTarget =>
  (IMMUNE_TARGETS as readonly string[]).includes(v ?? '');
const isLevel = (v: string | null): v is ResponseLevel =>
  (RESPONSE_LEVELS as readonly string[]).includes(v ?? '');

/** Biểu tượng nhỏ cho đối tượng: mầm bệnh, hạt phấn (vô hại), tế bào của chính mình */
function TargetIcon({ target }: { target: ImmuneTarget }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden>
      {target === 'germ' && (
        <g style={{ fill: 'var(--bio-germ)' }}>
          <rect x={5} y={8} width={14} height={8} rx={4} />
          <path d="M19 12 C22 10 22 15 24 13" style={{ fill: 'none', stroke: 'var(--bio-germ)' }} />
        </g>
      )}
      {target === 'harmless' && (
        <g style={{ fill: 'var(--bio-innate)' }}>
          <circle cx={12} cy={12} r={5} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <circle key={i} cx={12 + 7 * Math.cos(a)} cy={12 + 7 * Math.sin(a)} r={1.6} />;
          })}
        </g>
      )}
      {target === 'self' && (
        <g>
          <circle
            cx={12}
            cy={12}
            r={9}
            style={{ fill: 'var(--bio-tissue)', stroke: 'var(--muted)', strokeWidth: 1.5 }}
          />
          <circle cx={13} cy={11} r={3.5} style={{ fill: 'var(--muted)' }} />
        </g>
      )}
    </svg>
  );
}

/** Ba thanh tăng dần thể hiện cường độ phản ứng */
function LevelBars({ level }: { level: ResponseLevel }) {
  const n = RESPONSE_LEVELS.indexOf(level);
  return (
    <svg viewBox="0 0 18 14" className="h-3.5 w-auto" aria-hidden>
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={i * 6}
          y={10 - i * 4}
          width={4}
          height={4 + i * 4}
          rx={1}
          style={{ fill: i < [0, 2, 3][n]! ? 'var(--fg)' : 'var(--border)' }}
        />
      ))}
    </svg>
  );
}

/**
 * Bảng 3 × 3: phản ứng nhắm vào cái gì (hàng) và mạnh cỡ nào (cột). Mỗi hàng chỉ có một ô khoẻ
 * mạnh; mọi ô còn lại là một nhóm bệnh. Ô đang chọn nằm trên URL (`?target=&level=`).
 */
export function ImmuneMatrix() {
  const t = useTranslations('biology.disorders');
  const tb = useTranslations('biology');
  const locale = useLocale() as 'vi' | 'en';
  const [targetParam, setTarget] = useUrlParam('target');
  const [levelParam, setLevel] = useUrlParam('level');
  const target: ImmuneTarget = isTarget(targetParam) ? targetParam : 'harmless';
  const level: ResponseLevel = isLevel(levelParam) ? levelParam : 'moderate';
  const outcome = immuneOutcome(target, level);
  const disorder = DISORDERS.find((d) => d.id === outcome.disorder) ?? null;

  return (
    <section
      aria-label={t('matrixTitle')}
      className="hud-frame grid gap-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
    >
      <div className="min-w-0 space-y-2">
        <div
          role="group"
          aria-label={t('matrixAria')}
          className="grid grid-cols-[minmax(6.5rem,auto)_repeat(3,minmax(0,1fr))] gap-1.5 text-sm"
        >
          <div aria-hidden className="contents">
            <span className="hud-label self-end p-1 text-muted">
              {t('targetHead')} ↓ / {t('levelHead')} →
            </span>
            {RESPONSE_LEVELS.map((l) => (
              <span
                key={l}
                className="flex items-center justify-center gap-1.5 p-1 text-center text-xs font-medium"
              >
                <LevelBars level={l} />
                {t(`level.${l}`)}
              </span>
            ))}
          </div>
          {IMMUNE_TARGETS.map((tg) => (
            <div key={tg} className="contents">
              <span aria-hidden className="flex items-center gap-2 p-1 font-medium">
                <TargetIcon target={tg} />
                {t(`target.${tg}`)}
              </span>
              {RESPONSE_LEVELS.map((l) => {
                const o = immuneOutcome(tg, l);
                const on = tg === target && l === level;
                return (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={on}
                    aria-label={t('cellAria', {
                      target: t(`target.${tg}`),
                      level: t(`level.${l}`),
                      outcome: t(`outcome.${o.id}.name`),
                    })}
                    onClick={() => {
                      setTarget(tg);
                      setLevel(l);
                    }}
                    className={cn(
                      'bio-mv flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border p-1.5 text-center text-xs leading-tight outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      on ? 'border-fg ring-2 ring-fg/30' : 'border-border hover:border-accent'
                    )}
                    style={{
                      background: `color-mix(in oklch, ${o.harmful ? 'var(--danger)' : 'var(--series-3)'} ${on ? 22 : 9}%, transparent)`,
                    }}
                  >
                    {o.harmful ? (
                      <CircleAlert
                        className="size-4"
                        style={{ color: 'var(--danger)' }}
                        aria-hidden
                      />
                    ) : (
                      <CircleCheck
                        className="size-4"
                        style={{ color: 'var(--series-3)' }}
                        aria-hidden
                      />
                    )}
                    <span>{t(`outcome.${o.id}.name`)}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <p className="text-xs text-muted">{t('matrixHint')}</p>
      </div>

      <div
        aria-live="polite"
        className="space-y-3 rounded-2xl border border-border bg-bg p-4"
        style={{
          borderColor: `color-mix(in oklch, ${outcome.harmful ? 'var(--danger)' : 'var(--series-3)'} 55%, var(--border))`,
        }}
      >
        <p className="flex items-center gap-2 text-sm font-medium">
          {outcome.harmful ? (
            <CircleAlert className="size-4" style={{ color: 'var(--danger)' }} aria-hidden />
          ) : (
            <CircleCheck className="size-4" style={{ color: 'var(--series-3)' }} aria-hidden />
          )}
          {outcome.harmful ? t('harmful') : t('healthy')}
        </p>
        <h3 className="font-display text-xl font-semibold">{t(`outcome.${outcome.id}.name`)}</h3>
        <p className="text-muted">
          {t('pairing', { target: t(`target.${target}`), level: t(`level.${level}`) })}
        </p>
        <p>{t(`outcome.${outcome.id}.text`)}</p>
        {disorder && (
          <div className="space-y-1.5">
            <p className="hud-label text-muted">{t('cellsInvolved')}</p>
            <ul className="flex flex-wrap gap-1.5">
              {disorder.cells.map((slug) => (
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
            <a
              href={`#disorder-${disorder.id}`}
              className="inline-block text-sm text-accent underline-offset-2 hover:underline"
            >
              {t('readMore', { name: t(`${disorder.id}.title`) })}
            </a>
          </div>
        )}
        {!outcome.harmful && <p className="text-sm text-muted">{tb('disorders.healthyNote')}</p>}
      </div>
    </section>
  );
}
