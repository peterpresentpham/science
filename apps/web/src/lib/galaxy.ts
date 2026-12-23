import {
  distanceToCenter,
  GALAXY_PLACES,
  type GalaxyKind,
  type GalaxyPlace,
  type GalaxyPlaceId,
  LY_PER_KPC,
} from '@science/astro';

import { formatNumber } from './format';

export type { GalaxyKind, GalaxyPlaceId } from '@science/astro';
export { GALAXY_KINDS, GALAXY_PLACES } from '@science/astro';

/** Màu của từng loại (luôn kèm tên) */
export const GALAXY_COLOR: Record<GalaxyKind, string> = {
  structure: '#b9c6e6',
  blackhole: '#ff8a4c',
  nebula: '#ff7fb0',
  cluster: '#ffd27a',
  star: '#8fd0ff',
  galaxy: '#c39bff',
};

export const PLACE_BY_ID = new Map(GALAXY_PLACES.map((p) => [p.id, p]));
export const isGalaxyPlace = (v: string | null): v is GalaxyPlaceId =>
  v !== null && PLACE_BY_ID.has(v as GalaxyPlaceId);

/** Năm ánh sáng, làm tròn 2–3 chữ số có nghĩa vì khoảng cách thiên văn chỉ biết tới mức đó */
export function lightYears(ly: number, locale: string): string {
  if (ly < 100) return formatNumber(ly, locale, 1);
  const step = 10 ** (Math.floor(Math.log10(ly)) - (ly < 1000 ? 1 : 2));
  return formatNumber(Math.round(ly / step) * step, locale, 0);
}

export interface GalaxyFact {
  key: 'fromSun' | 'fromCenter' | 'size';
  value: string;
}
export function galaxyFacts(p: GalaxyPlace, locale: string): GalaxyFact[] {
  // Điểm đặt nhãn của nhánh xoắn không phải một nơi cụ thể nên không có khoảng cách
  if (p.kind === 'structure') return [];
  const facts: GalaxyFact[] = [];
  if (p.distance > 0)
    facts.push({ key: 'fromSun', value: lightYears(p.distance * LY_PER_KPC, locale) });
  if (p.id !== 'sgrA')
    facts.push({ key: 'fromCenter', value: lightYears(distanceToCenter(p) * LY_PER_KPC, locale) });
  if (p.sizeLy) facts.push({ key: 'size', value: lightYears(p.sizeLy, locale) });
  return facts;
}

/** Thước tỉ lệ: số tròn (1, 2, 5 × 10ⁿ) năm ánh sáng vừa khoảng `maxPx` điểm ảnh */
export function scaleBar(kpcPerPixel: number, maxPx: number): { ly: number; px: number } {
  const max = kpcPerPixel * maxPx * LY_PER_KPC;
  const pow = 10 ** Math.floor(Math.log10(max));
  const ly = ([5, 2, 1].find((k) => k * pow <= max) ?? 1) * pow;
  return { ly, px: (ly / max) * maxPx };
}
