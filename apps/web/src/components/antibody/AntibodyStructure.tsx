'use client';

import { Pause, Play } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { type DomainId, IGG_DOMAINS, IGG_STRUCTURE } from '@/lib/bio';
import { BASE_PATH } from '@/lib/elements';
import { cn } from '@/lib/format';
import { useMediaQuery } from '@/lib/use-media-query';

import { COLOR_MODES, type ColorMode, domainKey, KEY_COLORS, MODE_KEYS } from './colors';

const AntibodyMol = dynamic(() => import('./AntibodyMol'), { ssr: false });

/* ---------- Sơ đồ chữ Y (2D) ---------- */

const DOMAIN_W = 22;
const DOMAIN_H = 38;
const GAP = 3;

/** Toạ độ cục bộ của một vùng trên cánh tay Fab (trục cánh hướng lên, s = phía ngoài) */
function armRect(id: DomainId, s: -1 | 1) {
  const heavy = id === 'VH' || id === 'CH1';
  const far = id === 'VH' || id === 'VL';
  const x = heavy ? -DOMAIN_W / 2 : s > 0 ? DOMAIN_W / 2 + GAP : -DOMAIN_W * 1.5 - GAP;
  const y = far ? -2 * DOMAIN_H - 2 * GAP - 14 : -DOMAIN_H - 14;
  return { x, y };
}

function AntibodyDiagram({
  mode,
  focus,
  onFocus,
}: {
  mode: ColorMode;
  focus: DomainId | null;
  onFocus: (d: DomainId | null) => void;
}) {
  const t = useTranslations('biology.antibody');
  const color = (id: DomainId) => {
    const d = IGG_DOMAINS.find((x) => x.id === id)!;
    return KEY_COLORS[domainKey(d, mode)];
  };
  const domain = (id: DomainId, x: number, y: number, w: number, h: number, key: string) => {
    const active = focus === id;
    const dim = focus !== null && !active;
    return (
      <rect
        key={key}
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        role="button"
        tabIndex={0}
        aria-label={t(`domain.${id}`)}
        aria-pressed={active}
        onClick={() => onFocus(active ? null : id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onFocus(active ? null : id);
          }
        }}
        className="bio-mv cursor-pointer outline-none focus-visible:stroke-[var(--ring)]"
        style={{
          fill: color(id),
          opacity: dim ? 0.3 : 1,
          stroke: active ? 'var(--fg)' : 'var(--bg)',
          strokeWidth: active ? 2.5 : 2,
        }}
      />
    );
  };
  const CX = 160;
  const HY = 142;
  return (
    <svg
      viewBox="0 0 320 300"
      className="h-auto w-full max-w-sm"
      role="group"
      aria-label={t('diagramAria')}
    >
      {([-1, 1] as const).map((s) => (
        <g key={s} transform={`translate(${CX + s * 8} ${HY}) rotate(${s * 38})`}>
          {(['VH', 'CH1', 'VL', 'CL'] as const).map((id) => {
            const r = armRect(id, s);
            return domain(id, r.x, r.y, DOMAIN_W, DOMAIN_H, `${s}${id}`);
          })}
        </g>
      ))}
      {/* Bản lề và thân Fc: hai chuỗi nặng song song */}
      {([-1, 1] as const).map((s) => {
        const x = s < 0 ? CX - DOMAIN_W - 1 : CX + 1;
        return (
          <g key={s}>
            {domain('hinge', x + 6, HY - 10, DOMAIN_W - 12, 24, `${s}h`)}
            {domain('CH2', x, HY + 18, DOMAIN_W, DOMAIN_H, `${s}c2`)}
            {domain('CH3', x, HY + 18 + DOMAIN_H + GAP, DOMAIN_W, DOMAIN_H, `${s}c3`)}
          </g>
        );
      })}
      {/* Nhãn */}
      {([-1, 1] as const).map((s) => (
        <text
          key={s}
          x={CX + s * 112}
          y={22}
          textAnchor="middle"
          style={{ fontSize: 11, fill: 'var(--fg)' }}
        >
          {t('bindingSite')}
        </text>
      ))}
      <text
        x={CX - 128}
        y={HY - 2}
        textAnchor="middle"
        style={{ fontSize: 12, fill: 'var(--muted)' }}
      >
        Fab
      </text>
      <text
        x={CX + 128}
        y={HY - 2}
        textAnchor="middle"
        style={{ fontSize: 12, fill: 'var(--muted)' }}
      >
        Fab
      </text>
      <text x={CX + 40} y={HY + 70} style={{ fontSize: 12, fill: 'var(--muted)' }}>
        Fc
      </text>
      <text x={CX + 22} y={HY + 6} style={{ fontSize: 10, fill: 'var(--muted)' }}>
        {t('hingeLabel')}
      </text>
    </svg>
  );
}

/**
 * Cấu trúc kháng thể: mô hình 3D thật (IgG1 người, PDB 1HZH) cạnh sơ đồ chữ Y. Chọn cách tô màu;
 * bấm một vùng trên sơ đồ hoặc trên mô hình để làm nổi vùng đó.
 */
export function AntibodyStructure() {
  const t = useTranslations('biology.antibody');
  const [mode, setMode] = useState<ColorMode>('part');
  const [focus, setFocus] = useState<DomainId | null>(null);
  const [glycans, setGlycans] = useState(true);
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [spinOn, setSpin] = useState(true);
  const spin = spinOn && !reduce;
  const [pdb, setPdb] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Chỉ tải cấu trúc (≈ 450 KB, ≈ 115 KB nén) và 3Dmol khi khung sắp hiện ra
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let cancelled = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        fetch(`${BASE_PATH}/data/structures/${IGG_STRUCTURE.file}`)
          .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
          .then((text) => !cancelled && setPdb(text))
          .catch(() => !cancelled && setFailed(true));
      },
      { rootMargin: '300px' }
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, []);

  return (
    <section
      aria-label={t('structureTitle')}
      className="hud-frame grid gap-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
    >
      <div ref={box} className="relative min-w-0 rounded-2xl border border-border bg-bg">
        {pdb ? (
          <AntibodyMol
            pdb={pdb}
            mode={mode}
            focus={focus}
            glycans={glycans}
            spin={spin}
            label={t('modelAria')}
            onPick={(d) => setFocus((f) => (f === d ? null : d))}
          />
        ) : (
          <div className="flex h-[22rem] items-center justify-center p-6 text-center text-sm text-muted sm:h-[28rem]">
            {failed ? t('loadFailed') : t('loading')}
          </div>
        )}
        <div className="absolute top-2 right-2 flex gap-1.5">
          <button
            type="button"
            onClick={() => setSpin((s) => !s)}
            disabled={reduce}
            aria-pressed={spin}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-surface/90 px-3 py-1 text-xs outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
          >
            {spin ? (
              <Pause className="size-3" aria-hidden />
            ) : (
              <Play className="size-3" aria-hidden />
            )}
            {t('spin')}
          </button>
          <button
            type="button"
            onClick={() => setGlycans((g) => !g)}
            aria-pressed={glycans}
            className="rounded-full border border-border bg-surface/90 px-3 py-1 text-xs outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent"
          >
            {t('glycans')}
          </button>
        </div>
        <p className="absolute bottom-2 left-3 text-xs text-muted">{t('modelHint')}</p>
      </div>

      <div className="space-y-4">
        <div role="group" aria-label={t('colorBy')} className="flex flex-wrap items-center gap-1.5">
          <span className="hud-label mr-1 text-muted">{t('colorBy')}</span>
          {COLOR_MODES.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={m === mode}
              onClick={() => setMode(m)}
              className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
            >
              {t(`mode.${m}`)}
            </button>
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label={t('legend')}>
          {MODE_KEYS[mode].map((k) => (
            <li key={k} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-3 rounded-sm"
                style={{ background: KEY_COLORS[k] }}
              />
              {t(`key.${k}`)}
            </li>
          ))}
          {glycans && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="h-1 w-3 rounded-sm bg-[#a3a3a3]" />
              {t('key.glycan')}
            </li>
          )}
        </ul>
        <div className="flex justify-center">
          <AntibodyDiagram mode={mode} focus={focus} onFocus={setFocus} />
        </div>
        <div
          aria-live="polite"
          className={cn('min-h-20 rounded-2xl border border-border p-3 text-sm')}
        >
          {focus ? (
            <>
              <p className="font-medium">{t(`domain.${focus}`)}</p>
              <p className="text-muted">{t(`domainInfo.${focus}`)}</p>
            </>
          ) : (
            <p className="text-muted">{t(`modeInfo.${mode}`)}</p>
          )}
        </div>
      </div>
      <p className="text-xs text-muted lg:col-span-2">{t('structureNote')}</p>
    </section>
  );
}
