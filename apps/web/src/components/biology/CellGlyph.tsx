import type { ReactNode } from 'react';

/**
 * Hình vẽ cách điệu của từng loại tế bào miễn dịch, vẽ quanh gốc toạ độ trong hộp 100×100
 * (bán kính màng ≈ 50). Đặc điểm nhận dạng theo hình dưới kính hiển vi: nhân nhiều thuỳ của bạch cầu
 * trung tính, hạt của dưỡng bào, tua của tế bào tua, thụ thể chữ Y của tế bào B…
 * Không có chữ bên trong; tên luôn nằm cạnh hình.
 */

const mix = (c: string, pct: number) => `color-mix(in oklch, ${c} ${pct}%, transparent)`;

function Membrane({ c, d }: { c: string; d?: string }) {
  const style = { fill: mix(c, 16), stroke: c, strokeWidth: 3.5 };
  return d ? <path d={d} style={style} /> : <circle r={46} style={style} />;
}

const nucleus = (c: string) => ({ fill: mix(c, 62) });

function Granules({ c, n, r = 3, spread = 36, seed = 1, pct = 85 }: GranuleProps) {
  const dots: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    // Rải đều theo xoắn ốc Fermat: ổn định, không cần số ngẫu nhiên
    const a = i * 2.39996 + seed;
    const d = spread * Math.sqrt((i + 0.5) / n);
    dots.push(
      <circle
        key={i}
        cx={Math.cos(a) * d}
        cy={Math.sin(a) * d}
        r={r}
        style={{ fill: mix(c, pct) }}
      />
    );
  }
  return <>{dots}</>;
}
interface GranuleProps {
  c: string;
  n: number;
  r?: number;
  spread?: number;
  seed?: number;
  pct?: number;
}

/** Thụ thể chữ Y quanh màng (tế bào B) */
function Receptors({ c, n, r = 46 }: { c: string; n: number; r?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 360;
        return (
          <path
            key={i}
            d={`M0 ${-r} v-7 m0 0 l-5 -6 m5 6 l5 -6`}
            transform={`rotate(${a})`}
            style={{ fill: 'none', stroke: c, strokeWidth: 2.6, strokeLinecap: 'round' }}
          />
        );
      })}
    </>
  );
}

/** Thụ thể của tế bào T: gạch ngắn hai nhánh */
function TReceptors({ c, n }: { c: string; n: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <path
          key={i}
          d="M-3 -46 v-8 M3 -46 v-8"
          transform={`rotate(${(i / n) * 360 + 10})`}
          style={{ stroke: c, strokeWidth: 2.6, strokeLinecap: 'round' }}
        />
      ))}
    </>
  );
}

const MACROPHAGE =
  'M-44 -8 C-50 -30 -30 -52 -6 -46 C10 -58 40 -46 44 -24 C58 -8 52 22 36 34 C26 52 -2 54 -18 44 C-40 46 -56 22 -44 -8 Z';
const DENDRITIC =
  'M0 -22 L10 -60 L16 -18 L52 -40 L26 -4 L62 14 L22 18 L30 58 L4 26 L-20 60 L-16 20 L-58 30 L-26 2 L-56 -30 L-14 -16 L-22 -56 Z';
const MONO_NUCLEUS = 'M-26 -6 C-26 -26 26 -26 26 -6 C26 14 12 22 0 10 C-12 22 -26 14 -26 -6 Z';

export function CellGlyph({ slug, color }: { slug: string; color: string }) {
  const c = color;
  switch (slug) {
    case 'neutrophil':
      return (
        <g>
          <Membrane c={c} />
          <Granules c={c} n={22} r={1.8} pct={45} />
          <path
            d="M-20 -6 Q-10 10 0 8 Q10 10 20 -6"
            style={{ fill: 'none', stroke: mix(c, 62), strokeWidth: 5 }}
          />
          <circle cx={-20} cy={-8} r={12} style={nucleus(c)} />
          <circle cx={0} cy={10} r={12} style={nucleus(c)} />
          <circle cx={20} cy={-8} r={12} style={nucleus(c)} />
        </g>
      );
    case 'eosinophil':
      return (
        <g>
          <Membrane c={c} />
          <Granules c={c} n={34} r={3.2} pct={55} seed={2} />
          <ellipse cx={-15} cy={0} rx={13} ry={17} style={nucleus(c)} />
          <ellipse cx={15} cy={0} rx={13} ry={17} style={nucleus(c)} />
        </g>
      );
    case 'basophil':
      return (
        <g>
          <Membrane c={c} />
          <ellipse cx={0} cy={0} rx={22} ry={16} style={nucleus(c)} />
          <Granules c={c} n={30} r={4.4} pct={95} seed={3} spread={38} />
        </g>
      );
    case 'mast-cell':
      return (
        <g>
          <Membrane c={c} />
          <Granules c={c} n={44} r={3.4} pct={80} seed={4} spread={40} />
          <circle r={14} style={nucleus(c)} />
        </g>
      );
    case 'monocyte':
      return (
        <g>
          <Membrane c={c} />
          <path d={MONO_NUCLEUS} transform="scale(1.25)" style={nucleus(c)} />
        </g>
      );
    case 'macrophage':
      return (
        <g>
          <Membrane c={c} d={MACROPHAGE} />
          <ellipse cx={-6} cy={4} rx={16} ry={13} style={nucleus(c)} />
          <circle
            cx={22}
            cy={-14}
            r={8}
            style={{ fill: 'none', stroke: mix(c, 70), strokeWidth: 2.5 }}
          />
          <circle
            cx={18}
            cy={20}
            r={6}
            style={{ fill: 'none', stroke: mix(c, 70), strokeWidth: 2.5 }}
          />
          <circle
            cx={-26}
            cy={-20}
            r={5}
            style={{ fill: 'none', stroke: mix(c, 70), strokeWidth: 2.5 }}
          />
        </g>
      );
    case 'dendritic-cell':
      return (
        <g>
          <path
            d={DENDRITIC}
            style={{ fill: mix(c, 16), stroke: c, strokeWidth: 3.2, strokeLinejoin: 'round' }}
          />
          <circle r={13} style={nucleus(c)} />
        </g>
      );
    case 'nk-cell':
      return (
        <g>
          <Membrane c={c} />
          <circle cx={-8} cy={-4} r={24} style={nucleus(c)} />
          <circle cx={26} cy={14} r={5} style={{ fill: mix(c, 95) }} />
          <circle cx={20} cy={28} r={4} style={{ fill: mix(c, 95) }} />
          <circle cx={32} cy={-2} r={4} style={{ fill: mix(c, 95) }} />
        </g>
      );
    case 'helper-t':
      return (
        <g>
          <TReceptors c={c} n={9} />
          <Membrane c={c} />
          <circle r={34} style={nucleus(c)} />
        </g>
      );
    case 'cytotoxic-t':
      return (
        <g>
          <TReceptors c={c} n={9} />
          <Membrane c={c} />
          <circle cx={-6} r={30} style={nucleus(c)} />
          <circle cx={30} cy={-8} r={4.5} style={{ fill: mix(c, 95) }} />
          <circle cx={32} cy={8} r={4.5} style={{ fill: mix(c, 95) }} />
        </g>
      );
    case 'b-cell':
      return (
        <g>
          <Receptors c={c} n={8} />
          <Membrane c={c} />
          <circle r={34} style={nucleus(c)} />
        </g>
      );
    case 'plasma-cell':
      return (
        <g>
          <ellipse rx={52} ry={40} style={{ fill: mix(c, 16), stroke: c, strokeWidth: 3.5 }} />
          {[-22, -10, 2, 14].map((y) => (
            <path
              key={y}
              d={`M-40 ${y} Q-14 ${y - 6} 6 ${y}`}
              style={{ fill: 'none', stroke: mix(c, 55), strokeWidth: 2.4 }}
            />
          ))}
          <circle cx={26} cy={2} r={17} style={nucleus(c)} />
        </g>
      );
    case 'memory-cell':
      return (
        <g>
          <circle
            r={58}
            style={{ fill: 'none', stroke: c, strokeWidth: 2.4, strokeDasharray: '6 6' }}
          />
          <Receptors c={c} n={6} />
          <Membrane c={c} />
          <circle r={32} style={nucleus(c)} />
        </g>
      );
    default:
      return <Membrane c={c} />;
  }
}

/** Biểu tượng tế bào đứng riêng (thẻ, danh sách) */
export function CellIcon({
  slug,
  color,
  className,
}: {
  slug: string;
  color: string;
  className?: string;
}) {
  return (
    <svg viewBox="-66 -66 132 132" className={className} aria-hidden>
      <CellGlyph slug={slug} color={color} />
    </svg>
  );
}

/** Vi khuẩn (cầu khuẩn): khối cầu nhỏ, ba gai tam giác là "kháng nguyên" mà tế bào B/T khớp */
export function Bacterium({ color }: { color: string }) {
  return (
    <g>
      <circle r={9} style={{ fill: mix(color, 45), stroke: color, strokeWidth: 2 }} />
      {[0, 120, 240].map((a) => (
        <path
          key={a}
          d="M-3 -9 L0 -14 L3 -9 Z"
          transform={`rotate(${a})`}
          style={{ fill: color }}
        />
      ))}
    </g>
  );
}

/** Kháng thể chữ Y */
export function Antibody({ color }: { color: string }) {
  return (
    <path
      d="M0 8 V0 L-6 -8 M0 0 L6 -8"
      style={{
        fill: 'none',
        stroke: color,
        strokeWidth: 2.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }}
    />
  );
}
