/**
 * Bác sĩ cây: từ các dấu hiệu nhìn thấy, xếp hạng những nguyên nhân thường gặp. Đây là phép cộng điểm
 * đơn giản: mỗi dấu hiệu ủng hộ (+) hoặc làm yếu (−) một nguyên nhân. Điểm là ước lượng theo hướng dẫn
 * của University of Maryland Extension và Iowa State Extension, không phải xác suất.
 */
import type { Myth } from './myths';

export const PLANT_CAUSES = [
  'overwatering',
  'underwatering',
  'lowLight',
  'sunburn',
  'dryAir',
  'cold',
  'pests',
  'aging',
] as const;
export type PlantCause = (typeof PLANT_CAUSES)[number];

type Weights = Partial<Record<PlantCause, number>>;

/** Dấu hiệu, chia nhóm theo chỗ cần nhìn */
export const PLANT_CLUES = {
  leaf: {
    yellowLower: { overwatering: 2, aging: 2, lowLight: 1, underwatering: 1 },
    brownTips: { dryAir: 2, underwatering: 1, cold: 1 },
    drooping: { overwatering: 1, underwatering: 2, cold: 1 },
    bleached: { sunburn: 3 },
    leggy: { lowLight: 3 },
    fading: { lowLight: 2 },
    sticky: { pests: 3 },
    suddenDrop: { cold: 2, underwatering: 1 },
  },
  soil: {
    soggy: { overwatering: 3, underwatering: -3 },
    boneDry: { underwatering: 3, overwatering: -3 },
    mushy: { overwatering: 3, underwatering: -1, aging: -2 },
    gnats: { overwatering: 1 },
  },
  place: {
    dim: { lowLight: 2, sunburn: -2 },
    directSun: { sunburn: 2, lowLight: -3 },
    airCon: { dryAir: 2, cold: 1 },
    draught: { cold: 2 },
    onlyOldest: { aging: 2, pests: -1 },
  },
} as const satisfies Record<string, Record<string, Weights>>;

export type ClueGroup = keyof typeof PLANT_CLUES;
export type PlantClue = { [G in ClueGroup]: keyof (typeof PLANT_CLUES)[G] }[ClueGroup];

const WEIGHTS = Object.assign({}, ...Object.values(PLANT_CLUES)) as Record<PlantClue, Weights>;
export const PLANT_CLUE_IDS = Object.keys(WEIGHTS) as PlantClue[];

export interface Diagnosis {
  cause: PlantCause;
  score: number;
  /** Những dấu hiệu ủng hộ nguyên nhân này */
  support: PlantClue[];
}

/** Các nguyên nhân có điểm dương, cao trước */
export function diagnosePlant(clues: readonly PlantClue[]): Diagnosis[] {
  const unique = [...new Set(clues)];
  return PLANT_CAUSES.map((cause) => ({
    cause,
    score: unique.reduce((sum, c) => sum + (WEIGHTS[c][cause] ?? 0), 0),
    support: unique.filter((c) => (WEIGHTS[c][cause] ?? 0) > 0),
  }))
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score);
}

/** Hiểu lầm hay sự thật về cây; lời nằm trong `plants.care.myths.items.<id>` */
export const PLANT_MYTHS: readonly Myth[] = [
  {
    id: 'cleanAir',
    verdict: false,
    source: {
      title:
        'Cummings & Waring (2019), J Expo Sci Environ Epidemiol: Potted plants do not improve indoor air quality',
      href: 'https://doi.org/10.1038/s41370-019-0175-9',
    },
  },
  {
    id: 'redLeaf',
    verdict: false,
    source: { title: 'Wikipedia: Anthocyanin', href: 'https://en.wikipedia.org/wiki/Anthocyanin' },
  },
  {
    id: 'cam',
    verdict: true,
    source: {
      title: 'Wikipedia: Crassulacean acid metabolism',
      href: 'https://en.wikipedia.org/wiki/Crassulacean_acid_metabolism',
    },
  },
  {
    id: 'gravel',
    verdict: false,
    source: {
      title:
        'Chalker-Scott (Washington State University): The Myth of Drainage Material in Container Plantings',
      href: 'https://wpcdn.web.wsu.edu/wp-puyallup/uploads/sites/403/2015/03/container-drainage.pdf',
    },
  },
  {
    id: 'terrarium',
    verdict: true,
    source: { title: 'Wikipedia: Terrarium', href: 'https://en.wikipedia.org/wiki/Terrarium' },
  },
  {
    id: 'droop',
    verdict: false,
    source: {
      title: 'University of Maryland Extension: Indoor Plant Problems – Nonliving',
      href: 'https://extension.umd.edu/resources/yard-garden/indoor-plants/indoor-plant-problems-nonliving',
    },
  },
  {
    id: 'drops',
    verdict: false,
    source: {
      title: 'Egri et al. (2010), New Phytologist: Optics of sunlit water drops on leaves',
      href: 'https://doi.org/10.1111/j.1469-8137.2009.03150.x',
    },
  },
  {
    id: 'lean',
    verdict: true,
    source: {
      title: 'Wikipedia: Phototropism',
      href: 'https://en.wikipedia.org/wiki/Phototropism',
    },
  },
  {
    id: 'bedroom',
    verdict: false,
    source: {
      title: 'Wikipedia: Photosynthesis',
      href: 'https://en.wikipedia.org/wiki/Photosynthesis',
    },
  },
  {
    id: 'leggy',
    verdict: true,
    source: { title: 'Wikipedia: Etiolation', href: 'https://en.wikipedia.org/wiki/Etiolation' },
  },
];
