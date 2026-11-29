'use client';

import { useTranslations } from 'next-intl';

import { BODY_COLOR, type ConstellationId, constellationWidths } from '@/lib/astro';

const C = 180;
const ORBIT = 70;
const RING = 138;
const pt = (lonDeg: number, r: number) => {
  const a = (lonDeg * Math.PI) / 180;
  return [C + r * Math.cos(a), C - r * Math.sin(a)] as const;
};
function arc(from: number, to: number, r: number) {
  const [x1, y1] = pt(from, r);
  const [x2, y2] = pt(to, r);
  const large = (((to - from) % 360) + 360) % 360 > 180 ? 1 : 0;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${large} 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/**
 * Nhìn từ trên cực Bắc hoàng đạo: Trái Đất quay quanh Mặt Trời (ngược chiều kim đồng hồ), vòng ngoài là
 * 13 chòm sao ở rất xa. Từ Trái Đất nhìn qua Mặt Trời thấy chòm "sau lưng" Mặt Trời; chòm đối diện là
 * chòm thấy rõ lúc nửa đêm.
 */
export function OrbitView({
  sunLon,
  sunIn,
  nightIn,
  label,
}: {
  /** Kinh độ hoàng đạo J2000 của Mặt Trời nhìn từ Trái Đất */
  sunLon: number;
  sunIn: ConstellationId;
  nightIn: ConstellationId;
  label: string;
}) {
  const t = useTranslations('astronomy');
  const [ex, ey] = pt(sunLon + 180, ORBIT);
  const [sx, sy] = pt(sunLon, RING - 12);
  const [nx, ny] = pt(sunLon + 180, RING - 12);
  return (
    <svg
      viewBox="0 0 360 360"
      className="h-auto w-full max-w-[22rem]"
      role="img"
      aria-label={label}
    >
      {constellationWidths().map((c) => {
        const on = c.id === sunIn;
        const night = c.id === nightIn;
        const mid = c.from + c.width / 2;
        const [lx, ly] = pt(mid, RING + 22);
        return (
          <g key={c.id}>
            <path
              d={arc(c.from + 0.6, c.from + c.width - 0.6, RING)}
              className="bio-mv"
              style={{
                fill: 'none',
                stroke: on ? 'var(--accent)' : night ? 'var(--fg)' : 'var(--border)',
                strokeWidth: on || night ? 12 : 9,
                opacity: night && !on ? 0.45 : 1,
              }}
            />
            <text
              x={lx}
              y={ly + 3}
              textAnchor="middle"
              style={{
                fontSize: c.width < 10 ? 8.5 : 10,
                fill: on ? 'var(--fg)' : 'var(--muted)',
                fontWeight: on ? 600 : 400,
              }}
            >
              {t(`con.${c.id}`)}
            </text>
          </g>
        );
      })}
      <circle
        cx={C}
        cy={C}
        r={ORBIT}
        style={{ fill: 'none', stroke: 'var(--border)', strokeDasharray: '3 4' }}
      />
      {/* Hướng nhìn: Trái Đất → Mặt Trời → chòm phía sau; và hướng nửa đêm */}
      <line
        x1={ex}
        y1={ey}
        x2={sx}
        y2={sy}
        style={{ stroke: 'var(--accent)', strokeWidth: 1.5, strokeDasharray: '5 4' }}
      />
      <line
        x1={ex}
        y1={ey}
        x2={nx}
        y2={ny}
        style={{ stroke: 'var(--muted)', strokeWidth: 1.2, strokeDasharray: '2 4' }}
      />
      <circle cx={C} cy={C} r={14} style={{ fill: BODY_COLOR.sun }} />
      <circle
        cx={ex}
        cy={ey}
        r={7}
        className="bio-mv"
        style={{ fill: '#3b82f6', stroke: 'var(--bg)', strokeWidth: 2 }}
      />
      <text
        x={ex}
        y={ey - 12}
        textAnchor="middle"
        style={{
          fontSize: 11,
          fill: 'var(--fg)',
          fontWeight: 600,
          paintOrder: 'stroke',
          stroke: 'var(--bg)',
          strokeWidth: 3,
        }}
      >
        {t('body.earth')}
      </text>
      <path
        d={arc(sunLon + 150, sunLon + 175, ORBIT + 12)}
        markerEnd="url(#orbit-arrow)"
        style={{ fill: 'none', stroke: 'var(--muted)', strokeWidth: 1.2 }}
      />
      <defs>
        <marker
          id="orbit-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 Z" style={{ fill: 'var(--muted)' }} />
        </marker>
      </defs>
    </svg>
  );
}
