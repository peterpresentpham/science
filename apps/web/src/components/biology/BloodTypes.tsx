'use client';

import { Check, TriangleAlert, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
  BLOOD_TYPES,
  type BloodAntigen,
  bloodId,
  bloodLabel,
  type BloodType,
  parseBloodId,
  plasmaAntibodies,
  redCellAntigens,
  transfuseRedCells,
  type TransfusionResult,
} from '@/lib/bio';
import { cn } from '@/lib/format';
import { useUrlParam } from '@/lib/url-state';

/** Kháng nguyên: hình khác nhau (tam giác, vuông, tròn) để không chỉ dựa vào màu */
const ANTIGEN_COLOR: Record<BloodAntigen, string> = { A: '#3b82f6', B: '#f59e0b', D: '#10b981' };

function AntigenMark({ a, x, y, s = 5 }: { a: BloodAntigen; x: number; y: number; s?: number }) {
  const style = { fill: ANTIGEN_COLOR[a], stroke: 'var(--bg)', strokeWidth: 1 };
  if (a === 'A')
    return (
      <path
        d={`M${x} ${y - s} L${x + s} ${y + s * 0.8} L${x - s} ${y + s * 0.8} Z`}
        style={style}
      />
    );
  if (a === 'B')
    return (
      <rect x={x - s * 0.85} y={y - s * 0.85} width={s * 1.7} height={s * 1.7} style={style} />
    );
  return <circle cx={x} cy={y} r={s * 0.85} style={style} />;
}

/** Hồng cầu: đĩa lõm hai mặt, kháng nguyên rải quanh mép */
function RedCell({ b, x, y, r = 24 }: { b: BloodType; x: number; y: number; r?: number }) {
  const ags = redCellAntigens(b);
  const marks = 9;
  return (
    <g>
      <circle cx={x} cy={y} r={r} style={{ fill: 'var(--bio-blood)', opacity: 0.85 }} />
      <circle
        cx={x}
        cy={y}
        r={r * 0.45}
        style={{ fill: 'color-mix(in oklch, var(--bio-blood) 55%, var(--bg))' }}
      />
      {ags.length > 0 &&
        Array.from({ length: marks }, (_, i) => {
          const a = ags[i % ags.length]!;
          const ang = (i / marks) * Math.PI * 2 - Math.PI / 2;
          return <AntigenMark key={i} a={a} x={x + Math.cos(ang) * r} y={y + Math.sin(ang) * r} />;
        })}
    </g>
  );
}

/** Kháng thể chống A hoặc chống B (IgM thật là năm chữ Y; ở đây vẽ một chữ Y cho gọn) */
function AntiBody({
  target,
  x,
  y,
  rot = 0,
}: {
  target: 'A' | 'B';
  x: number;
  y: number;
  rot?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path
        d="M0 10 V0 L-7 -9 M0 0 L7 -9"
        style={{
          fill: 'none',
          stroke: ANTIGEN_COLOR[target],
          strokeWidth: 2.6,
          strokeLinecap: 'round',
        }}
      />
      <AntigenMark a={target} x={0} y={14} s={3} />
    </g>
  );
}

const RESULT_ICON: Record<TransfusionResult, typeof Check> = {
  ok: Check,
  agglutinate: X,
  sensitize: TriangleAlert,
};

function Picker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: BloodType;
  onChange: (b: BloodType) => void;
}) {
  return (
    <div role="group" aria-label={label} className="space-y-1.5">
      <p className="hud-label text-muted">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {BLOOD_TYPES.map((b) => (
          <button
            key={bloodId(b)}
            type="button"
            aria-pressed={bloodId(b) === bloodId(value)}
            onClick={() => onChange(b)}
            className="tabular min-w-12 rounded-full border border-border px-2.5 py-1 font-mono text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
          >
            {bloodLabel(b)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Ba khung: hồng cầu người cho, huyết tương người nhận, và khi trộn lẫn */
function Scene({ donor, recipient }: { donor: BloodType; recipient: BloodType }) {
  const t = useTranslations('biology.blood');
  const abs = plasmaAntibodies(recipient);
  const { result } = transfuseRedCells(donor, recipient);
  const clump = result === 'agglutinate';
  const abList = abs.length ? abs : [];
  const plasmaAbs = Array.from({ length: abList.length ? 6 : 0 }, (_, i) => ({
    target: abList[i % abList.length]!,
    x: 238 + (i % 3) * 52,
    y: 70 + Math.floor(i / 3) * 70,
    rot: ((i * 47) % 60) - 30,
  }));
  // Khi trộn: vón thành cụm (kháng thể bắc cầu giữa các hồng cầu) hoặc trôi rời rạc
  const mix = clump
    ? [
        [480, 92],
        [520, 104],
        [496, 136],
        [536, 146],
        [462, 132],
      ]
    : [
        [446, 64],
        [540, 78],
        [478, 150],
        [560, 160],
        [510, 112],
      ];
  const clash = transfuseRedCells(donor, recipient).clash;
  return (
    <svg
      viewBox="0 0 600 220"
      className="h-auto w-full"
      role="img"
      aria-label={t(`sceneAria.${result}`)}
    >
      {[
        [0, t('donorCells', { type: bloodLabel(donor) })],
        [205, t('recipientPlasma', { type: bloodLabel(recipient) })],
        [410, t('mixed')],
      ].map(([x, label]) => (
        <g key={String(x)}>
          <rect
            x={Number(x) + 2}
            y={20}
            width={186}
            height={196}
            rx={16}
            style={{ fill: 'var(--bg)', stroke: 'var(--border)' }}
          />
          <text
            x={Number(x) + 95}
            y={13}
            textAnchor="middle"
            style={{ fontSize: 12, fill: 'var(--muted)' }}
          >
            {label}
          </text>
        </g>
      ))}
      {[
        [60, 72],
        [130, 100],
        [72, 160],
        [140, 172],
      ].map(([x, y], i) => (
        <RedCell key={i} b={donor} x={x!} y={y!} />
      ))}
      {plasmaAbs.map((a, i) => (
        <AntiBody key={i} {...a} />
      ))}
      {!abList.length && (
        <text x={300} y={122} textAnchor="middle" style={{ fontSize: 12, fill: 'var(--muted)' }}>
          {t('noAntibodies')}
        </text>
      )}
      {mix.map(([x, y], i) => (
        <RedCell key={i} b={donor} x={x!} y={y!} r={clump ? 20 : 22} />
      ))}
      {clump &&
        [
          [500, 98, 20],
          [508, 124, -30],
          [480, 114, 60],
          [516, 142, 10],
          [480, 140, -50],
        ].map(([x, y, r], i) => (
          <AntiBody key={`c${i}`} target={clash[i % clash.length]!} x={x!} y={y!} rot={r!} />
        ))}
      {!clump &&
        abList.map((a, i) => (
          <AntiBody key={`f${i}`} target={a} x={445 + i * 120} y={196} rot={i ? 20 : -20} />
        ))}
    </svg>
  );
}

/**
 * Nhóm máu: chọn nhóm của người cho và người nhận (hồng cầu), xem kháng thể của người nhận có bám vào
 * hồng cầu người cho không. Có bảng tương hợp 8 × 8; cặp đang chọn nằm trên URL.
 */
export function BloodTypes() {
  const t = useTranslations('biology.blood');
  const [dParam, setD] = useUrlParam('donor');
  const [rParam, setR] = useUrlParam('recipient');
  const donor = parseBloodId(dParam) ?? BLOOD_TYPES[3]!; // A+
  const recipient = parseBloodId(rParam) ?? BLOOD_TYPES[1]!; // O+
  const { result, clash } = transfuseRedCells(donor, recipient);
  const Icon = RESULT_ICON[result];
  const ags = redCellAntigens(donor);
  const abs = plasmaAntibodies(recipient);

  return (
    <div className="space-y-8">
      <section
        aria-label={t('labTitle')}
        className="hud-frame space-y-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Picker label={t('donor')} value={donor} onChange={(b) => setD(bloodId(b))} />
          <Picker label={t('recipient')} value={recipient} onChange={(b) => setR(bloodId(b))} />
        </div>
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="min-w-[32rem]">
            <Scene donor={donor} recipient={recipient} />
          </div>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm" aria-label={t('legend')}>
          {(['A', 'B', 'D'] as const).map((a) => (
            <li key={a} className="flex items-center gap-1.5">
              <svg viewBox="-7 -7 14 14" className="size-3.5" aria-hidden>
                <AntigenMark a={a} x={0} y={0} />
              </svg>
              {t(`antigen.${a}`)}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <svg viewBox="-9 -11 18 28" className="h-4 w-3" aria-hidden>
              <AntiBody target="A" x={0} y={0} />
            </svg>
            {t('antibodyKey')}
          </li>
        </ul>
        <div
          aria-live="polite"
          className={cn(
            'flex gap-3 rounded-2xl border p-4',
            result === 'ok' ? 'border-accent/50 bg-accent/5' : 'border-[var(--bio-germ)]'
          )}
        >
          <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div className="space-y-1">
            <p className="font-medium">
              {t(`result.${result}`, {
                donor: bloodLabel(donor),
                recipient: bloodLabel(recipient),
              })}
            </p>
            <p className="text-sm text-muted">
              {t('carries', {
                donor: bloodLabel(donor),
                antigens: ags.length
                  ? ags.map((a) => t(`antigenShort.${a}`)).join(', ')
                  : t('none'),
              })}{' '}
              {t('has', {
                recipient: bloodLabel(recipient),
                antibodies: abs.length ? abs.map((a) => t(`antiShort.${a}`)).join(', ') : t('none'),
              })}
            </p>
            <p className="text-sm">
              {result === 'agglutinate'
                ? t('why.agglutinate', { clash: clash.map((a) => t(`antiShort.${a}`)).join(', ') })
                : t(`why.${result}`)}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-display text-2xl font-semibold">{t('tableTitle')}</h2>
          <p className="text-muted">{t('tableIntro')}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[34rem] border-separate border-spacing-1 text-center text-sm">
            <caption className="sr-only">{t('tableCaption')}</caption>
            <thead>
              <tr>
                <th scope="col" className="p-1 text-left text-xs font-normal text-muted">
                  {t('tableCorner')}
                </th>
                {BLOOD_TYPES.map((d) => (
                  <th key={bloodId(d)} scope="col" className="tabular p-1 font-mono font-semibold">
                    {bloodLabel(d)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BLOOD_TYPES.map((r) => (
                <tr key={bloodId(r)}>
                  <th scope="row" className="tabular p-1 text-left font-mono font-semibold">
                    {bloodLabel(r)}
                  </th>
                  {BLOOD_TYPES.map((d) => {
                    const res = transfuseRedCells(d, r).result;
                    const I = RESULT_ICON[res];
                    const current =
                      bloodId(d) === bloodId(donor) && bloodId(r) === bloodId(recipient);
                    return (
                      <td key={bloodId(d)} className="p-0">
                        <button
                          type="button"
                          onClick={() => {
                            setD(bloodId(d));
                            setR(bloodId(r));
                          }}
                          aria-label={t('cellAria', {
                            donor: bloodLabel(d),
                            recipient: bloodLabel(r),
                            result: t(`short.${res}`),
                          })}
                          aria-pressed={current}
                          className={cn(
                            'flex size-10 items-center justify-center rounded-lg border outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            res === 'ok' && 'border-accent/40 bg-accent/10',
                            res === 'agglutinate' && 'border-border bg-surface-2 text-muted',
                            res === 'sensitize' && 'border-dashed border-[var(--bio-germ)]',
                            current && 'ring-2 ring-[var(--fg)]'
                          )}
                        >
                          <I className="size-4" aria-hidden />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {(['ok', 'agglutinate', 'sensitize'] as const).map((r) => {
            const I = RESULT_ICON[r];
            return (
              <li key={r} className="flex items-center gap-1.5">
                <I className="size-4" aria-hidden />
                {t(`short.${r}`)}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
