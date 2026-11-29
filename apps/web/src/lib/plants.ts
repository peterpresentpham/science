import { leafColor, type Plant, PLANTS, type RegionId } from '@science/bio';

export type {
  ColorMechanism,
  LeafPattern,
  LeafShape,
  PigmentId,
  PigmentMix,
  Plant,
  RegionId,
} from '@science/bio';
export {
  absorbance,
  absorbedFraction,
  leafColor,
  MECHANISMS,
  PIGMENTS,
  PLANT_BY_SLUG,
  PLANTS,
  reflectance,
  wavelengthColor,
  WAVELENGTHS,
  WL_MAX,
  WL_MIN,
} from '@science/bio';

export type RegionColors = Partial<Record<RegionId, string>> & { main: string };

/** Màu từng vùng lá của một cây (tính từ sắc tố) */
export function plantColors(p: Plant): RegionColors {
  return Object.fromEntries(p.regions.map((r) => [r.id, leafColor(r.mix)])) as RegionColors;
}

/** Tính sẵn một lần cho mọi cây: dùng ở thẻ cây, ô chọn lá, hình minh hoạ */
export const PLANT_COLORS: ReadonlyMap<string, RegionColors> = new Map(
  PLANTS.map((p) => [p.slug, plantColors(p)])
);

export const plantAnchor = (slug: string) => `plant-${slug}`;
export const leafLabHref = (slug: string) => `/biology/plants/leaf-colors?plant=${slug}`;
