'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { branchColor } from '@/lib/bio';
import { cn } from '@/lib/format';

import { Antibody, CellGlyph } from './CellGlyph';

const STEPS = ['first', 'arm', 'again'] as const;
const INNATE = branchColor('innate');
const ADAPTIVE = branchColor('adaptive');
const POLLEN = 'var(--bio-innate)';

function Pollen({ x, y, r = 7 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} style={{ fill: POLLEN }}>
      <circle
        r={r}
        style={{ fill: `color-mix(in oklch, ${POLLEN} 55%, transparent)`, stroke: POLLEN }}
      />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return <circle key={i} cx={(r + 2) * Math.cos(a)} cy={(r + 2) * Math.sin(a)} r={1.6} />;
      })}
    </g>
  );
}

/** IgE gắn trên màng tế bào mast: chân Y cắm vào màng, hai tay hướng ra ngoài */
function BoundIgE({ angle, cx, cy, r }: { angle: number; cx: number; cy: number; r: number }) {
  const a = (angle * Math.PI) / 180;
  const px = cx + (r + 8) * Math.cos(a);
  const py = cy + (r + 8) * Math.sin(a);
  return (
    <g transform={`translate(${px} ${py}) rotate(${angle + 90})`}>
      <Antibody color={ADAPTIVE} />
    </g>
  );
}

function Scene({ step }: { step: number }) {
  const MX = 200;
  const MY = 110;
  const MR = 48;
  const angles = [-150, -110, -70, -30, 10, 190];
  return (
    <svg viewBox="0 0 320 200" className="h-auto w-full max-w-md" aria-hidden>
      {step === 0 ? (
        <g>
          {/* Tế bào B gặp phấn hoa, tạo IgE */}
          <g transform="translate(90 110) scale(0.6)">
            <CellGlyph slug="b-cell" color={ADAPTIVE} />
          </g>
          <Pollen x={38} y={60} />
          {[0, 1, 2, 3].map((i) => (
            <g
              key={i}
              transform={`translate(${170 + i * 30} ${70 + (i % 2) * 40}) rotate(${i * 35 - 40})`}
              className="bio-fade"
            >
              <Antibody color={ADAPTIVE} />
            </g>
          ))}
          <path
            d="M132 105 L160 95"
            style={{ stroke: 'var(--muted)', strokeWidth: 1.5, markerEnd: 'url(#al-arrow)' }}
          />
        </g>
      ) : (
        <g>
          <g transform={`translate(${MX} ${MY}) scale(${MR / 60})`}>
            <CellGlyph slug="mast-cell" color={INNATE} />
          </g>
          {angles.map((a) => (
            <BoundIgE key={a} angle={a} cx={MX} cy={MY} r={MR} />
          ))}
          {step === 2 && (
            <>
              {/* Phấn hoa bắc cầu giữa hai IgE kề nhau */}
              <Pollen
                x={MX + (MR + 26) * Math.cos((-90 * Math.PI) / 180)}
                y={MY + (MR + 26) * Math.sin((-90 * Math.PI) / 180)}
                r={8}
              />
              <Pollen
                x={MX + (MR + 26) * Math.cos((-10 * Math.PI) / 180)}
                y={MY + (MR + 26) * Math.sin((-10 * Math.PI) / 180)}
                r={8}
              />
              {/* Histamine thoát ra */}
              {Array.from({ length: 14 }, (_, i) => {
                const a = (i / 14) * Math.PI * 2 + 0.3;
                const d = MR + 40 + (i % 3) * 10;
                return (
                  <circle
                    key={i}
                    cx={MX + d * Math.cos(a)}
                    cy={MY + d * Math.sin(a) * 0.8}
                    r={2.6}
                    className="bio-fade"
                    style={{ fill: 'var(--danger)' }}
                  />
                );
              })}
            </>
          )}
          {step === 1 && <Pollen x={50} y={50} />}
        </g>
      )}
      <defs>
        <marker
          id="al-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0 0 L10 5 L0 10 Z" style={{ fill: 'var(--muted)' }} />
        </marker>
      </defs>
    </svg>
  );
}

/** Dị ứng xảy ra qua hai lần gặp: lần đầu "nạp" IgE lên tế bào mast, lần sau mới có triệu chứng */
export function AllergySteps() {
  const t = useTranslations('biology.disorders.allergySteps');
  const [step, setStep] = useState(0);
  const id = STEPS[step]!;
  return (
    <section
      aria-label={t('title')}
      className="hud-frame grid gap-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
    >
      <div className="flex items-center justify-center rounded-2xl border border-border bg-bg p-3">
        <Scene step={step} />
      </div>
      <div className="flex flex-col gap-4">
        <ol className="flex gap-1.5" aria-label={t('stepsAria')}>
          {STEPS.map((s, i) => (
            <li key={s} className="flex-1">
              <button
                type="button"
                aria-current={i === step ? 'step' : undefined}
                onClick={() => setStep(i)}
                className={cn(
                  'w-full rounded-xl border px-2 py-1.5 text-left text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  i === step
                    ? 'border-accent bg-accent/10 font-medium'
                    : 'border-border hover:border-accent'
                )}
              >
                {i + 1}. {t(`${s}.short`)}
              </button>
            </li>
          ))}
        </ol>
        <div aria-live="polite" className="space-y-2">
          <h3 className="font-display text-xl font-semibold">{t(`${id}.title`)}</h3>
          <p>{t(`${id}.text`)}</p>
          <p className="text-sm text-muted">{t(`${id}.feel`)}</p>
        </div>
        <div className="mt-auto flex gap-2">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => s - 1)}
            className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
          >
            <ChevronLeft className="size-4" aria-hidden />
            {t('prev')}
          </button>
          <button
            type="button"
            disabled={step === STEPS.length - 1}
            onClick={() => setStep((s) => s + 1)}
            className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-sm font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 dark:text-bg"
          >
            {t('next')}
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
