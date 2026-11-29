import type { CSSProperties, ReactNode } from 'react';

import { branchColor, GERM_COLOR, responseAt, seeded } from '@/lib/bio';

import { Antibody, Bacterium, CellGlyph } from './CellGlyph';

/**
 * Mặt cắt da tại vết xước, vẽ theo thời điểm `hours`. Mọi thứ là hàm của mức hoạt động trong
 * `responseAt` (minh hoạ định tính); khi thời điểm đổi, CSS transition lo phần chuyển động (tế bào bò
 * từ mạch máu tới vết thương, tế bào tua đi về hạch…). Bật giảm chuyển động thì nhảy thẳng tới trạng thái mới.
 *
 * Bố cục (đơn vị của viewBox 800×440): da 50–100, mô 100–335, mạch máu ~345–390, khung hạch bạch huyết
 * bên phải (x 580–785). Hạch thật nằm xa vết thương; khung bên phải là "ô phóng to".
 */

const W = 800;
const H = 440;
const WOUND_X = 395;
const INNATE = branchColor('innate');
const ADAPTIVE = branchColor('adaptive');

const rnd = seeded(20261129);
const jitter = (spread: number) => (rnd() - 0.5) * 2 * spread;

/** Vi khuẩn: điểm đầu danh sách nằm sát vết rách, nên khi ít vi khuẩn chúng vẫn ở đúng chỗ */
const BACTERIA = Array.from({ length: 28 }, (_, i) => ({
  x: WOUND_X + jitter(26 + i * 5),
  y: 112 + Math.pow(rnd(), 0.9) * (40 + i * 5),
}));
const NEUTROPHILS = Array.from({ length: 9 }, (_, i) => ({
  from: { x: 70 + i * 52, y: 367 },
  to: { x: WOUND_X + jitter(105), y: 132 + rnd() * 130 },
}));
const MACROPHAGES = Array.from({ length: 4 }, (_, i) => ({
  from: { x: 150 + i * 95, y: 367 },
  to: { x: WOUND_X + jitter(120), y: 160 + rnd() * 110 },
}));
const MAST_CELLS = [
  { x: 300, y: 160 },
  { x: 505, y: 200 },
];
const ANTIBODIES = Array.from({ length: 20 }, () => ({
  x: WOUND_X + jitter(120),
  y: 118 + rnd() * 150,
  r: Math.round(jitter(60)),
}));
/** Kho tế bào T/B trong hạch: mỗi tế bào một hình dạng nhận diện; chỉ ô số 5 và 10 khớp (tam giác) */
const SHAPES = ['circle', 'square', 'diamond', 'cross', 'bar', 'ring'] as const;
const MATCH = new Set([5, 10]);
const LYMPHOCYTES = Array.from({ length: 16 }, (_, i) => ({
  x: 640 + (i % 4) * 33,
  y: 148 + Math.floor(i / 4) * 34,
  shape: MATCH.has(i) ? ('triangle' as const) : SHAPES[i % SHAPES.length]!,
}));
const CLONE_OFFSETS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2 + 0.4;
  return { x: Math.cos(a) * 19, y: Math.sin(a) * 17 };
});

/** Đường bạch huyết từ vết thương tới hạch (bezier bậc hai) */
const LYMPH = { p0: { x: 440, y: 230 }, c: { x: 560, y: 70 }, p1: { x: 690, y: 118 } };
function onLymph(p: number) {
  const q = 1 - p;
  return {
    x: q * q * LYMPH.p0.x + 2 * q * p * LYMPH.c.x + p * p * LYMPH.p1.x,
    y: q * q * LYMPH.p0.y + 2 * q * p * LYMPH.c.y + p * p * LYMPH.p1.y,
  };
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function Mover({
  x,
  y,
  scale = 1,
  opacity = 1,
  children,
}: {
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  children: ReactNode;
}) {
  const style: CSSProperties = {
    transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(3)})`,
    opacity: Number(opacity.toFixed(3)),
  };
  return (
    <g className="bio-mv" style={style}>
      {children}
    </g>
  );
}

function Marker({ shape, color }: { shape: (typeof LYMPHOCYTES)[number]['shape']; color: string }) {
  const s = { fill: color };
  switch (shape) {
    case 'triangle':
      return <path d="M0 -5 L5 4 L-5 4 Z" style={s} />;
    case 'square':
      return <rect x={-4} y={-4} width={8} height={8} style={s} />;
    case 'diamond':
      return <path d="M0 -5 L5 0 L0 5 L-5 0 Z" style={s} />;
    case 'cross':
      return <path d="M-4 -1.5 H4 V1.5 H-4 Z M-1.5 -4 H1.5 V4 H-1.5 Z" style={s} />;
    case 'bar':
      return <rect x={-5} y={-2} width={10} height={4} style={s} />;
    case 'ring':
      return <circle r={3.5} style={{ fill: 'none', stroke: color, strokeWidth: 2 }} />;
    default:
      return <circle r={4} style={s} />;
  }
}

export interface SceneLabels {
  title: string;
  air: string;
  skin: string;
  tissue: string;
  vessel: string;
  lymph: string;
  node: string;
}

export function JourneyScene({ hours, labels }: { hours: number; labels: SceneLabels }) {
  const r = responseAt(hours);
  const nBacteria = Math.round(r.bacteria * BACTERIA.length);
  const nAntibodies = Math.round(r.antibodies * ANTIBODIES.length);
  const nClones = Math.round(r.lymphocytes * CLONE_OFFSETS.length);
  const late = hours > 40; // bạch cầu trung tính đã tới nơi: khi giảm thì chết tại chỗ, không quay về mạch
  const dendriteAt = onLymph(r.messenger);
  const matchLit = r.messenger > 0.9 || r.lymphocytes > 0.05;
  const vesselGrow = 12 * r.inflammation;

  const label: CSSProperties = {
    fontSize: 11,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    fill: 'var(--muted)',
    fontFamily: 'var(--font-mono, ui-monospace)',
  };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={labels.title}
      className="bio-scene h-auto w-full"
    >
      <defs>
        <radialGradient
          id="bio-inflam"
          cx={WOUND_X}
          cy={130}
          r={210}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="var(--bio-blood)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--bio-blood)" stopOpacity="0" />
        </radialGradient>
        <clipPath id="bio-left">
          <rect x={0} y={0} width={565} height={H} />
        </clipPath>
      </defs>

      {/* Mô dưới da + viêm */}
      <rect x={0} y={100} width={565} height={300} style={{ fill: 'var(--bio-tissue)' }} />
      <rect
        x={0}
        y={100}
        width={565}
        height={300}
        fill="url(#bio-inflam)"
        className="bio-fade"
        style={{ opacity: Number(r.inflammation.toFixed(3)) }}
      />

      {/* Mạch máu: giãn ra khi viêm, hồng cầu chảy */}
      <g clipPath="url(#bio-left)">
        <rect
          x={0}
          y={345 - vesselGrow / 2}
          width={565}
          height={44 + vesselGrow}
          className="bio-fade"
          style={{
            fill: 'color-mix(in oklch, var(--bio-blood) 22%, var(--bio-tissue))',
            stroke: 'var(--bio-blood)',
            strokeWidth: 2,
          }}
        />
        <g className="bio-flow">
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse
              key={i}
              cx={-60 + i * 60}
              cy={i % 2 ? 360 : 376}
              rx={11}
              ry={6}
              style={{ fill: 'color-mix(in oklch, var(--bio-blood) 75%, transparent)' }}
            />
          ))}
        </g>
      </g>

      {/* Da, có vết rách hình chữ V */}
      <path
        d={`M0 50 H370 L392 100 H0 Z M418 50 H565 V100 H398 Z`}
        style={{ fill: 'var(--bio-skin)' }}
      />
      <path d="M0 62 H368 M420 62 H565" style={{ stroke: 'var(--border)', strokeWidth: 1 }} />

      {/* Đường bạch huyết tới hạch */}
      <path
        d={`M${LYMPH.p0.x} ${LYMPH.p0.y} Q${LYMPH.c.x} ${LYMPH.c.y} ${LYMPH.p1.x} ${LYMPH.p1.y}`}
        style={{
          fill: 'none',
          stroke: ADAPTIVE,
          strokeWidth: 2,
          strokeDasharray: '5 6',
          opacity: 0.55,
        }}
      />

      {/* Khung hạch bạch huyết */}
      <rect
        x={580}
        y={30}
        width={205}
        height={390}
        rx={18}
        style={{ fill: 'var(--surface)', stroke: 'var(--border)', strokeWidth: 1.5 }}
      />
      <ellipse
        cx={690}
        cy={228}
        rx={88}
        ry={150}
        style={{
          fill: 'color-mix(in oklch, var(--bio-adaptive) 9%, transparent)',
          stroke: ADAPTIVE,
          strokeWidth: 1.5,
        }}
      />

      {/* Dưỡng bào và histamin */}
      {MAST_CELLS.map((m, i) => (
        <g key={i}>
          {Array.from({ length: 10 }, (_, k) => {
            const a = (k / 10) * Math.PI * 2 + i;
            const d = 16 + 30 * r.inflammation;
            return (
              <Mover
                key={k}
                x={m.x + Math.cos(a) * d}
                y={m.y + Math.sin(a) * d}
                opacity={r.inflammation * 0.9}
              >
                <circle r={2.6} style={{ fill: INNATE }} />
              </Mover>
            );
          })}
          <Mover x={m.x} y={m.y} scale={0.24}>
            <CellGlyph slug="mast-cell" color={INNATE} />
          </Mover>
        </g>
      ))}

      {/* Vi khuẩn */}
      {BACTERIA.map((b, i) => (
        <Mover
          key={i}
          x={b.x}
          y={b.y}
          scale={i < nBacteria ? 1 : 0.4}
          opacity={i < nBacteria ? 1 : 0}
        >
          <Bacterium color={GERM_COLOR} />
        </Mover>
      ))}

      {/* Kháng thể bám quanh vi khuẩn */}
      {ANTIBODIES.map((a, i) => (
        <Mover key={i} x={a.x} y={a.y} opacity={i < nAntibodies ? 1 : 0}>
          <g transform={`rotate(${a.r})`}>
            <Antibody color={ADAPTIVE} />
          </g>
        </Mover>
      ))}

      {/* Bạch cầu trung tính: từ mạch máu bò tới vết thương */}
      {NEUTROPHILS.map((n, i) => {
        const on = r.neutrophils > (i + 0.5) / NEUTROPHILS.length;
        const at = on || late ? n.to : n.from;
        return (
          <Mover key={i} x={at.x} y={at.y} scale={0.27} opacity={on ? 1 : 0}>
            <CellGlyph slug="neutrophil" color={INNATE} />
          </Mover>
        );
      })}

      {/* Đại thực bào: bạch cầu đơn nhân rời mạch rồi lớn lên */}
      {MACROPHAGES.map((m, i) => {
        const on = r.macrophages > (i + 0.5) / MACROPHAGES.length;
        const at = on || hours > 200 ? m.to : m.from;
        return (
          <Mover key={i} x={at.x} y={at.y} scale={on ? 0.36 : 0.22} opacity={on ? 1 : 0}>
            <CellGlyph slug="macrophage" color={INNATE} />
          </Mover>
        );
      })}

      {/* Tế bào tua: mang mẫu vi khuẩn về hạch */}
      <Mover
        x={dendriteAt.x}
        y={dendriteAt.y}
        scale={0.3}
        opacity={clamp01((hours - 6) / 10) * (1 - 0.7 * r.memory)}
      >
        <CellGlyph slug="dendritic-cell" color={INNATE} />
        <g transform="translate(26 -26) scale(2.2)">
          <path d="M0 -5 L5 4 L-5 4 Z" style={{ fill: GERM_COLOR }} />
        </g>
      </Mover>

      {/* Kho tế bào T và B trong hạch; tế bào khớp sáng lên và nhân dòng */}
      {LYMPHOCYTES.map((l, i) => {
        const match = MATCH.has(i);
        return (
          <g key={i}>
            {match &&
              CLONE_OFFSETS.map((o, k) => (
                <Mover
                  key={k}
                  x={l.x + o.x}
                  y={l.y + o.y}
                  scale={k < nClones ? 0.13 : 0.05}
                  opacity={k < nClones ? 1 : 0}
                >
                  <circle
                    r={46}
                    style={{
                      fill: 'color-mix(in oklch, var(--bio-adaptive) 35%, transparent)',
                      stroke: ADAPTIVE,
                      strokeWidth: 8,
                    }}
                  />
                </Mover>
              ))}
            <Mover x={l.x} y={l.y} opacity={match ? 1 : 1 - 0.55 * r.lymphocytes}>
              <circle
                r={11}
                className="bio-fade"
                style={{
                  fill: 'color-mix(in oklch, var(--bio-adaptive) 18%, var(--surface))',
                  stroke: ADAPTIVE,
                  strokeWidth: match && matchLit ? 3 : 1.5,
                  filter:
                    match && matchLit
                      ? 'drop-shadow(0 0 5px color-mix(in oklch, var(--bio-adaptive) 80%, transparent))'
                      : 'none',
                }}
              />
              <Marker shape={l.shape} color={match ? GERM_COLOR : ADAPTIVE} />
            </Mover>
          </g>
        );
      })}

      {/* Tương bào */}
      {[655, 690, 725].map((x, i) => (
        <Mover
          key={x}
          x={x}
          y={i === 1 ? 338 : 328}
          scale={0.2}
          opacity={r.antibodies > (i + 0.5) / 3.5 ? 1 : 0}
        >
          <CellGlyph slug="plasma-cell" color={ADAPTIVE} />
        </Mover>
      ))}

      {/* Tế bào nhớ */}
      {[655, 725].map((x) => (
        <Mover key={x} x={x} y={292} scale={0.2} opacity={r.memory}>
          <CellGlyph slug="memory-cell" color={ADAPTIVE} />
        </Mover>
      ))}

      {/* Nhãn */}
      <text x={12} y={34} style={label}>
        {labels.air}
      </text>
      <text x={12} y={84} style={label}>
        {labels.skin}
      </text>
      <text x={12} y={124} style={label}>
        {labels.tissue}
      </text>
      <text x={12} y={334} style={label}>
        {labels.vessel}
      </text>
      <text x={540} y={156} textAnchor="end" style={{ ...label, fill: ADAPTIVE }}>
        {labels.lymph}
      </text>
      <text x={682} y={58} textAnchor="middle" style={label}>
        {labels.node}
      </text>
    </svg>
  );
}
