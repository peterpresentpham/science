import data from '../data/sky.json' with { type: 'json' };

/**
 * Bản đồ sao quanh hoàng đạo (toạ độ hoàng đạo J2000, độ), sinh bởi `scripts/fetch-sky.mjs` từ
 * d3-celestial: sao Hipparcos, đường nối và ranh giới IAU. Không vẽ tay.
 */
export type Star = { hip: number; lon: number; lat: number; mag: number; name: string | null };
export type Point = readonly [number, number];

type Raw = {
  source: { name: string; url: string; note: string };
  crossings: [number, string][];
  stars: [number, number, number, number][];
  names: Record<string, string>;
  lines: Record<string, [number, number][][]>;
  bounds: Record<string, [number, number][][]>;
};
const raw = data as unknown as Raw;

export const SKY_SOURCE = raw.source;

export const STARS: readonly Star[] = raw.stars.map(([hip, lon, lat, mag]) => ({
  hip,
  lon,
  lat,
  mag,
  name: raw.names[String(hip)] ?? null,
}));

/** Đường nối hình chòm (mỗi chòm nhiều đoạn gấp khúc) */
export const CONSTELLATION_LINES: Readonly<Record<string, readonly (readonly Point[])[]>> =
  raw.lines;

/** Ranh giới IAU của các chòm trên hoàng đạo (đa giác) */
export const CONSTELLATION_BOUNDS: Readonly<Record<string, readonly (readonly Point[])[]>> =
  raw.bounds;

/** Kinh độ J2000 nơi hoàng đạo đi vào từng chòm, theo thứ tự tăng dần */
export const ECLIPTIC_CROSSINGS: readonly { lon: number; id: string }[] = raw.crossings.map(
  ([lon, id]) => ({ lon, id })
);
