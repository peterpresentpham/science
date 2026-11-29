import type { ReactNode } from 'react';

import { seeded } from '@/lib/bio';
import type { LeafPattern, LeafShape, RegionId } from '@/lib/plants';

/**
 * Lá minh hoạ: dáng lá + hoa văn, tô bằng màu tính từ sắc tố (`leafColor`). Vẽ trong hộp 100×120,
 * ngọn lá hướng lên. `id` phải duy nhất trên trang (dùng cho clipPath).
 */

const OUTLINE: Record<Exclude<LeafShape, 'triangle' | 'rosette' | 'frond'>, string> = {
  heart: 'M50 6 C72 28 94 50 90 78 C87 100 66 112 50 98 C34 112 13 100 10 78 C6 50 28 28 50 6 Z',
  sword: 'M50 4 C61 28 66 66 63 116 L37 116 C34 66 39 28 50 4 Z',
  oval: 'M50 6 C80 20 92 58 80 90 C72 108 58 115 50 116 C42 115 28 108 20 90 C8 58 20 20 50 6 Z',
  lance: 'M50 4 C66 30 72 68 60 104 L50 116 L40 104 C28 68 34 30 50 4 Z',
};
const LEAFLET = 'M50 62 L22 20 C34 6 66 6 78 20 Z';
const PETAL = 'M50 62 C40 48 40 24 50 10 C60 24 60 48 50 62 Z';

function outlinePaths(shape: LeafShape): string[] {
  switch (shape) {
    case 'triangle':
      return [0, 120, 240].map((a) => rotatePath(LEAFLET, a));
    case 'rosette':
      return [
        ...Array.from({ length: 8 }, (_, i) => rotatePath(PETAL, i * 45 + 22)),
        ...Array.from({ length: 6 }, (_, i) => rotatePath(scalePath(PETAL, 0.62), i * 60)),
      ];
    case 'frond':
      return [FROND];
    default:
      return [OUTLINE[shape]];
  }
}

/** Lá quyển bá: thân giữa và các lá nhỏ mọc so le */
const FROND = (() => {
  const parts: string[] = ['M48 116 C47 80 50 40 50 6 L52 6 C52 40 53 80 52 116 Z'];
  for (let i = 0; i < 9; i++) {
    const y = 16 + i * 10.5;
    const w = 6 + Math.min(i, 5) * 3.2;
    const side = i % 2 ? 1 : -1;
    const x2 = 50 + side * w;
    parts.push(
      `M50 ${y + 6} Q${50 + side * w * 0.6} ${y - 4} ${x2} ${y - 2} Q${50 + side * w * 0.5} ${y + 6} 50 ${y + 9} Z`
    );
    parts.push(
      `M50 ${y + 2} Q${50 - side * w * 0.5} ${y - 7} ${50 - side * w * 0.8} ${y - 5} Q${50 - side * w * 0.4} ${y + 2} 50 ${y + 5} Z`
    );
  }
  return parts.join(' ');
})();

/** Xoay path quanh tâm (50, 62); chỉ dùng cho các path dạng M/L/C/Q/Z với toạ độ tuyệt đối */
function rotatePath(d: string, deg: number, cx = 50, cy = 62) {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return mapPoints(d, (x, y) => [
    cx + (x - cx) * c - (y - cy) * s,
    cy + (x - cx) * s + (y - cy) * c,
  ]);
}
function scalePath(d: string, k: number, cx = 50, cy = 62) {
  return mapPoints(d, (x, y) => [cx + (x - cx) * k, cy + (y - cy) * k]);
}
function mapPoints(d: string, f: (x: number, y: number) => [number, number]) {
  return d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, x, y) => {
    const [nx, ny] = f(Number(x), Number(y));
    return `${nx.toFixed(1)} ${ny.toFixed(1)}`;
  });
}

function Pattern({
  pattern,
  shape,
  accent,
  id,
}: {
  pattern: LeafPattern;
  shape: LeafShape;
  accent: string;
  id: string;
}): ReactNode {
  const rnd = seeded(id.length * 7919 + pattern.length);
  switch (pattern) {
    case 'marble':
      return Array.from({ length: 9 }, (_, i) => {
        const x = 15 + rnd() * 70;
        const y = 15 + rnd() * 90;
        const rx = 6 + rnd() * 12;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={rx}
            ry={rx * (0.4 + rnd() * 0.5)}
            transform={`rotate(${rnd() * 180} ${x} ${y})`}
            style={{ fill: accent }}
          />
        );
      });
    case 'margin':
      return outlinePaths(shape).map((d, i) => (
        <path key={i} d={d} style={{ fill: 'none', stroke: accent, strokeWidth: 11 }} />
      ));
    case 'veins': {
      const lateral = Array.from({ length: 6 }, (_, i) => {
        const y = 24 + i * 14;
        return `M50 ${y + 8} Q${30} ${y + 2} ${16 + i * 1.5} ${y - 4} M50 ${y + 8} Q${70} ${y + 2} ${84 - i * 1.5} ${y - 4}`;
      }).join(' ');
      const net = Array.from({ length: 10 }, (_, i) => {
        const y = 22 + i * 9;
        return `M${22 + (i % 3) * 3} ${y} L${78 - (i % 2) * 4} ${y + 2}`;
      }).join(' ');
      return (
        <g style={{ fill: 'none', stroke: accent, strokeLinecap: 'round' }}>
          <path d={net} style={{ strokeWidth: 1.4, opacity: 0.8 }} />
          <path d={lateral} style={{ strokeWidth: 2.4 }} />
          <path d="M50 8 L50 114" style={{ strokeWidth: 3.2 }} />
        </g>
      );
    }
    case 'spots':
      return Array.from({ length: 34 }, (_, i) => (
        <circle
          key={i}
          cx={12 + rnd() * 76}
          cy={10 + rnd() * 100}
          r={2 + rnd() * 3.4}
          style={{ fill: accent }}
        />
      ));
    case 'stripes':
      return [-1, 1].flatMap((side) =>
        [30, 62].map((y) => (
          <path
            key={`${side}${y}`}
            d={`M50 ${y} C${50 + side * 14} ${y - 6} ${50 + side * 22} ${y + 2} ${50 + side * 30} ${y + 12} L${50 + side * 30} ${y + 24} C${50 + side * 20} ${y + 14} ${50 + side * 12} ${y + 10} 50 ${y + 14} Z`}
            style={{ fill: accent }}
          />
        ))
      );
    case 'center':
      return outlinePaths(shape).map((d, i) => (
        <path key={i} d={scalePath(d, 0.6)} style={{ fill: accent }} />
      ));
    case 'tips':
      return outlinePaths(shape).map((d, i) => (
        <path key={i} d={d} style={{ fill: `url(#${id}-tips)` }} />
      ));
    case 'shimmer':
      return <rect x={0} y={0} width={100} height={120} style={{ fill: `url(#${id}-sheen)` }} />;
    default:
      return null;
  }
}

export function LeafArt({
  id,
  shape,
  pattern,
  colors,
  highlight,
  className,
}: {
  id: string;
  shape: LeafShape;
  pattern: LeafPattern;
  colors: Partial<Record<RegionId, string>> & { main: string };
  /** Vùng đang chỉnh: viền sáng để người xem biết đang tô vùng nào */
  highlight?: RegionId;
  className?: string;
}) {
  const paths = outlinePaths(shape);
  const accent = colors.accent ?? colors.main;
  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden>
      <defs>
        <clipPath id={`${id}-clip`}>
          {paths.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </clipPath>
        {/* Rosette: chóp lá đỏ dần ra ngoài (xa tâm) */}
        <radialGradient id={`${id}-tips`} cx={50} cy={62} r={58} gradientUnits="userSpaceOnUse">
          <stop offset="0.55" stopColor={colors.main} stopOpacity="0" />
          <stop offset="0.95" stopColor={accent} />
        </radialGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.1" stopColor={accent} stopOpacity="0.95" />
          <stop offset="0.45" stopColor={accent} stopOpacity="0.25" />
          <stop offset="0.7" stopColor={accent} stopOpacity="0.85" />
          <stop offset="1" stopColor={accent} stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect x={0} y={0} width={100} height={120} style={{ fill: colors.main }} />
        <Pattern pattern={pattern} shape={shape} accent={accent} id={id} />
      </g>
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          style={{
            fill: 'none',
            stroke: highlight ? 'var(--accent)' : 'color-mix(in oklch, var(--fg) 25%, transparent)',
            strokeWidth: highlight ? 1.6 : 0.8,
          }}
        />
      ))}
    </svg>
  );
}
