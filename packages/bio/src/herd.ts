import type { Localized } from './cells';
import { seeded } from './random';

/**
 * Miễn dịch cộng đồng: mô phỏng SIR ngẫu nhiên, rời rạc theo ngày, trộn đều (ai cũng có thể gặp ai).
 * Mỗi người đang lây, mỗi ngày, gặp ngẫu nhiên R0 / D người (D = số ngày lây); gặp người chưa miễn dịch
 * thì người đó nhiễm từ ngày hôm sau. Như vậy trong một cộng đồng chưa ai miễn dịch, mỗi người lây cho
 * trung bình R0 người, và ngưỡng miễn dịch cộng đồng đúng bằng 1 − 1/R0.
 * Giả định đơn giản: vaccine bảo vệ 100%, không ai mất miễn dịch, dân số không đổi.
 */

export type HerdState = 'S' | 'V' | 'I' | 'R';

export const HERD_POPULATION = 400;
export const INFECTIOUS_DAYS = 5;
const SEED_CASES = 3;
const MAX_DAYS = 160;

export interface HerdParams {
  r0: number;
  /** Tỉ lệ đã tiêm (0–1) */
  coverage: number;
  seed: number;
  population?: number;
}

export interface HerdRun {
  /** Trạng thái từng người theo từng ngày; frames[0] là ngày đầu */
  frames: HerdState[][];
  /** Ngày người đó bị nhiễm (null = không nhiễm) */
  infectedOn: (number | null)[];
  vaccinated: number;
  /** Số người chưa tiêm bị nhiễm trong cả đợt (kể cả ca khởi đầu) */
  infected: number;
  /** Số ca khởi đầu (người mang mầm bệnh từ ngoài vào) */
  seeds: number;
  /** Số người chưa tiêm mà không bị nhiễm nhờ những người xung quanh đã miễn dịch */
  spared: number;
  days: number;
}

export function herdThreshold(r0: number) {
  return r0 <= 1 ? 0 : 1 - 1 / r0;
}

export function simulateHerd({
  r0,
  coverage,
  seed,
  population = HERD_POPULATION,
}: HerdParams): HerdRun {
  const rnd = seeded(seed);
  const n = population;
  const state: HerdState[] = Array.from({ length: n }, () => 'S');
  const infectedOn: (number | null)[] = Array.from({ length: n }, () => null);
  const left = new Uint8Array(n);

  // Chọn đúng round(coverage·n) người đã tiêm (xáo trộn Fisher–Yates có hạt giống)
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const vaccinated = Math.round(Math.min(1, Math.max(0, coverage)) * n);
  for (let k = 0; k < vaccinated; k++) state[order[k]!] = 'V';
  const open = order.slice(vaccinated);
  const seeds = open.slice(0, SEED_CASES);
  for (const i of seeds) {
    state[i] = 'I';
    infectedOn[i] = 0;
    left[i] = INFECTIOUS_DAYS;
  }

  const frames: HerdState[][] = [state.slice()];
  const perDay = r0 / INFECTIOUS_DAYS;
  for (let day = 1; day <= MAX_DAYS; day++) {
    const newly: number[] = [];
    for (let i = 0; i < n; i++) {
      if (state[i] !== 'I') continue;
      // Số lần gặp hôm nay: phần nguyên của perDay, cộng một lần nữa với xác suất bằng phần lẻ
      const contacts = Math.floor(perDay) + (rnd() < perDay % 1 ? 1 : 0);
      for (let c = 0; c < contacts; c++) {
        const j = Math.floor(rnd() * n);
        if (j !== i && state[j] === 'S') newly.push(j);
      }
    }
    for (let i = 0; i < n; i++) {
      if (state[i] === 'I' && --left[i]! === 0) state[i] = 'R';
    }
    for (const j of newly) {
      if (state[j] !== 'S') continue;
      state[j] = 'I';
      infectedOn[j] = day;
      left[j] = INFECTIOUS_DAYS;
    }
    frames.push(state.slice());
    if (!state.includes('I')) break;
  }
  const infected = infectedOn.filter((d) => d !== null).length;
  return {
    frames,
    infectedOn,
    vaccinated,
    infected,
    seeds: seeds.length,
    spared: n - vaccinated - infected,
    days: frames.length - 1,
  };
}

/** Đếm theo trạng thái ở một ngày */
export function herdCounts(frame: readonly HerdState[]) {
  const c = { S: 0, V: 0, I: 0, R: 0 };
  for (const s of frame) c[s]++;
  return c;
}

/** Phần người chưa tiêm bị lây thêm (không tính ca khởi đầu) */
export const attackShare = (r: HerdRun, population = HERD_POPULATION) => {
  const exposed = population - r.vaccinated - r.seeds;
  return exposed > 0 ? (r.infected - r.seeds) / exposed : 0;
};

/**
 * Trung bình phần người chưa tiêm bị lây thêm (`attackShare`), theo từng mức tiêm, qua nhiều lần chạy (`runs` hạt giống).
 * Dùng cho đồ thị "dịch lớn cỡ nào khi tiêm x%".
 */
export function outbreakCurve(r0: number, levels: readonly number[], runs = 12) {
  return levels.map((coverage) => {
    let sum = 0;
    for (let s = 1; s <= runs; s++)
      sum += attackShare(simulateHerd({ r0, coverage, seed: s * 101 }));
    return { coverage, share: sum / runs };
  });
}

export interface DiseasePreset {
  id: 'flu' | 'covid' | 'polio' | 'measles';
  name: Localized;
  r0: number;
  /** Khoảng R0 hay được trích */
  range: readonly [number, number];
  note: Localized;
}

/**
 * R0 điển hình, theo bảng tổng hợp của Wikipedia "Basic reproduction number" và các bài tổng quan được
 * trích ở đó. R0 không phải hằng số của mầm bệnh: nó còn tuỳ cách người ta tiếp xúc với nhau.
 */
export const DISEASE_PRESETS: readonly DiseasePreset[] = [
  {
    id: 'flu',
    name: { vi: 'Cúm mùa', en: 'Seasonal flu' },
    r0: 1.3,
    range: [1.2, 1.4],
    note: { vi: 'Ước tính cho cúm mùa', en: 'Estimate for seasonal flu' },
  },
  {
    id: 'covid',
    name: { vi: 'COVID-19 (chủng đầu, 2020)', en: 'COVID-19 (original strain, 2020)' },
    r0: 2.9,
    range: [2.4, 3.4],
    note: {
      vi: 'Chủng ban đầu năm 2020; các biến thể sau này lây mạnh hơn nhiều',
      en: 'Original 2020 strain; later variants spread far more easily',
    },
  },
  {
    id: 'polio',
    name: { vi: 'Bại liệt', en: 'Polio' },
    r0: 6,
    range: [5, 7],
    note: { vi: 'Lây qua đường phân – miệng', en: 'Spread by the faecal–oral route' },
  },
  {
    id: 'measles',
    name: { vi: 'Sởi', en: 'Measles' },
    r0: 15,
    range: [12, 18],
    note: {
      vi: 'Một trong những bệnh lây mạnh nhất từng biết',
      en: 'One of the most contagious diseases known',
    },
  },
];
