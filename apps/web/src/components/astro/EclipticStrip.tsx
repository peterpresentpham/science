'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';

import {
  CONSTELLATION_BOUNDS,
  CONSTELLATION_LINES,
  type ConstellationId,
  constellationWidths,
  type Point,
  SIGNS,
  starRadius,
  STARS,
} from '@/lib/astro';

export type StripMarker = {
  id: string;
  /** Kinh độ, vĩ độ hoàng đạo J2000 (độ) */
  lon: number;
  lat: number;
  color: string;
  label: string;
  /** Bán kính (đơn vị SVG) */
  r?: number;
  /** Vạch dọc suốt dải (điểm xuân phân…) thay vì chấm */
  line?: boolean;
};

const W = 800;
/** Lệch kinh độ trong (−180, 180] */
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

/**
 * Dải trời quanh hoàng đạo nhìn như trên bầu trời thật (phương Nam, Bắc bán cầu): kinh độ tăng sang
 * trái. Sao Hipparcos, đường nối hình chòm, ranh giới IAU (nét đứt), tên chòm, và các dấu (Mặt Trời…).
 * `signStart`: kinh độ J2000 nơi cung Bạch Dương bắt đầu, để vẽ 12 cung đều nhau 30° (bỏ trống = không vẽ).
 */
export function EclipticStrip({
  center,
  span = 100,
  latRange = 20,
  markers = [],
  highlight,
  signStart,
  label,
}: {
  center: number;
  span?: number;
  latRange?: number;
  markers?: StripMarker[];
  highlight?: ConstellationId | null;
  signStart?: number | null;
  label: string;
}) {
  const t = useTranslations('astronomy');
  const clip = useId();
  const k = W / span;
  const bandH = 2 * latRange * k;
  const TOP = 6;
  const H = TOP + bandH + 44;
  const x = (lon: number) => W / 2 - wrap(lon - center) * k;
  const y = (lat: number) => TOP + (latRange - lat) * k;
  const visible = (lon: number, pad = 4) => Math.abs(wrap(lon - center)) <= span / 2 + pad;

  const path = (pts: readonly Point[], close = false) => {
    let d = '';
    let prev: Point | null = null;
    for (const p of pts) {
      const jump = prev && Math.abs(wrap(p[0] - prev[0])) > 60;
      // Không nối hai điểm ở hai đầu cửa sổ (đường vòng qua phía sau)
      const far = Math.abs(wrap(p[0] - center)) > 150;
      d += `${!prev || jump || far ? 'M' : 'L'}${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`;
      prev = far ? null : p;
    }
    return close ? `${d}Z` : d;
  };

  const widths = constellationWidths();
  const signs =
    signStart === null || signStart === undefined
      ? []
      : Array.from({ length: 12 }, (_, i) => signStart + i * 30);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={label}>
      <defs>
        <clipPath id={clip}>
          <rect x={0} y={TOP} width={W} height={bandH} />
        </clipPath>
      </defs>
      <rect
        x={0}
        y={TOP}
        width={W}
        height={bandH}
        rx={10}
        style={{ fill: 'color-mix(in oklch, var(--fg) 4%, var(--bg))' }}
      />
      <g clipPath={`url(#${clip})`}>
        {/* Chòm đang chọn: tô nhạt vùng ranh giới */}
        {highlight &&
          (CONSTELLATION_BOUNDS[highlight] ?? []).map((poly, i) => (
            <path
              key={`h${i}`}
              d={path(poly, true)}
              style={{ fill: 'color-mix(in oklch, var(--accent) 12%, transparent)' }}
            />
          ))}
        {Object.entries(CONSTELLATION_BOUNDS).map(([id, polys]) =>
          polys.map((poly, i) => (
            <path
              key={`${id}${i}`}
              d={path(poly, true)}
              style={{
                fill: 'none',
                stroke: 'var(--muted)',
                strokeWidth: 0.8,
                strokeDasharray: '3 4',
                opacity: 0.55,
              }}
            />
          ))
        )}
        {/* 12 cung đều nhau */}
        {signs.map((lon, i) => (
          <g key={i}>
            {visible(lon, 0) && (
              <line
                x1={x(lon)}
                x2={x(lon)}
                y1={TOP}
                y2={TOP + bandH}
                style={{ stroke: 'var(--accent)', strokeWidth: 1.5, opacity: 0.7 }}
              />
            )}
            {visible(lon + 15, -6) && (
              <text
                x={x(lon + 15)}
                y={TOP + bandH - 8}
                textAnchor="middle"
                style={{ fontSize: 12, fill: 'var(--accent)', fontWeight: 600 }}
              >
                {t('strip.signLabel', { sign: t(`sign.${SIGNS[i]}`) })}
              </text>
            )}
          </g>
        ))}
        {/* Hoàng đạo */}
        <line
          x1={0}
          x2={W}
          y1={y(0)}
          y2={y(0)}
          style={{ stroke: 'var(--accent)', strokeWidth: 1, strokeDasharray: '1 3', opacity: 0.8 }}
        />
        {Object.entries(CONSTELLATION_LINES).map(([id, segs]) =>
          segs.map((seg, i) => (
            <path
              key={`${id}${i}`}
              d={path(seg)}
              style={{
                fill: 'none',
                stroke: 'var(--fg)',
                strokeWidth: id === highlight ? 1.4 : 0.9,
                opacity: id === highlight ? 0.75 : 0.35,
              }}
            />
          ))
        )}
        {STARS.map(
          (s) =>
            visible(s.lon) &&
            Math.abs(s.lat) <= latRange + 1 && (
              <circle
                key={s.hip}
                cx={x(s.lon)}
                cy={y(s.lat)}
                r={starRadius(s.mag, 1.1)}
                style={{ fill: 'var(--fg)' }}
              />
            )
        )}
        {markers.map((m) =>
          m.line ? (
            <line
              key={m.id}
              x1={x(m.lon)}
              x2={x(m.lon)}
              y1={TOP}
              y2={TOP + bandH}
              style={{ stroke: m.color, strokeWidth: 2.5 }}
            />
          ) : (
            visible(m.lon, 0) && (
              <circle
                key={m.id}
                cx={x(m.lon)}
                cy={y(m.lat)}
                r={m.r ?? 6}
                className="bio-mv"
                style={{ fill: m.color, stroke: 'var(--bg)', strokeWidth: 2 }}
              />
            )
          )
        )}
      </g>
      {/* Nhãn dấu (ngoài vùng cắt để không bị che) */}
      {markers.map(
        (m) =>
          visible(m.lon, 0) && (
            <text
              key={`l${m.id}`}
              x={x(m.lon)}
              y={m.line ? TOP + 14 : y(m.lat) - (m.r ?? 6) - 5}
              textAnchor="middle"
              style={{
                fontSize: 13,
                fill: 'var(--fg)',
                fontWeight: 600,
                paintOrder: 'stroke',
                stroke: 'var(--bg)',
                strokeWidth: 3,
              }}
            >
              {m.label}
            </text>
          )
      )}
      {/* Tên chòm ở dưới dải, đặt giữa đoạn chòm chiếm trên hoàng đạo */}
      {widths.map((c) => {
        const mid = c.from + c.width / 2;
        if (!visible(mid, -4)) return null;
        return (
          <text
            key={c.id}
            x={x(mid)}
            y={TOP + bandH + 18}
            textAnchor="middle"
            style={{
              fontSize: 13,
              fill: c.id === highlight ? 'var(--fg)' : 'var(--muted)',
              fontWeight: c.id === highlight ? 600 : 400,
            }}
          >
            {t(`con.${c.id}`)}
          </text>
        );
      })}
      <text x={6} y={H - 6} style={{ fontSize: 11, fill: 'var(--muted)' }}>
        ← {t('strip.east')}
      </text>
      <text x={W - 6} y={H - 6} textAnchor="end" style={{ fontSize: 11, fill: 'var(--muted)' }}>
        {t('strip.west')} →
      </text>
    </svg>
  );
}
