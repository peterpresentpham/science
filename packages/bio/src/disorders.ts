/**
 * Khi hệ miễn dịch trục trặc. Hai câu hỏi định ra mọi trường hợp: phản ứng nhắm vào cái gì (mầm bệnh,
 * thứ vô hại, hay chính cơ thể) và phản ứng mạnh cỡ nào. Chỉ một ô trên ba hàng là "đúng việc".
 */

export const IMMUNE_TARGETS = ['germ', 'harmless', 'self'] as const;
export type ImmuneTarget = (typeof IMMUNE_TARGETS)[number];

export const RESPONSE_LEVELS = ['none', 'moderate', 'strong'] as const;
export type ResponseLevel = (typeof RESPONSE_LEVELS)[number];

export const DISORDER_IDS = ['allergy', 'autoimmunity', 'deficiency', 'storm'] as const;
export type DisorderId = (typeof DISORDER_IDS)[number];

export type OutcomeId =
  | 'cleared'
  | 'deficiency'
  | 'storm'
  | 'tolerance'
  | 'allergy'
  | 'anaphylaxis'
  | 'self-tolerance'
  | 'autoimmunity';

export type Outcome = {
  id: OutcomeId;
  /** Kết quả có hại cho cơ thể không */
  harmful: boolean;
  /** Nhóm bệnh tương ứng (null nếu khoẻ mạnh) */
  disorder: DisorderId | null;
};

const MATRIX: Record<ImmuneTarget, Record<ResponseLevel, Outcome>> = {
  germ: {
    none: { id: 'deficiency', harmful: true, disorder: 'deficiency' },
    moderate: { id: 'cleared', harmful: false, disorder: null },
    strong: { id: 'storm', harmful: true, disorder: 'storm' },
  },
  harmless: {
    none: { id: 'tolerance', harmful: false, disorder: null },
    moderate: { id: 'allergy', harmful: true, disorder: 'allergy' },
    strong: { id: 'anaphylaxis', harmful: true, disorder: 'allergy' },
  },
  self: {
    none: { id: 'self-tolerance', harmful: false, disorder: null },
    moderate: { id: 'autoimmunity', harmful: true, disorder: 'autoimmunity' },
    strong: { id: 'autoimmunity', harmful: true, disorder: 'autoimmunity' },
  },
};

/** Kết quả của một phản ứng: nhắm vào `target` với cường độ `level` */
export function immuneOutcome(target: ImmuneTarget, level: ResponseLevel): Outcome {
  return MATRIX[target][level];
}

/** Ô "khoẻ mạnh" của mỗi hàng */
export function healthyLevel(target: ImmuneTarget): ResponseLevel {
  return RESPONSE_LEVELS.find((l) => !MATRIX[target][l].harmful)!;
}

export type Disorder = {
  id: DisorderId;
  /** Tế bào chính gây ra hoặc bị ảnh hưởng (slug trong IMMUNE_CELLS) */
  cells: readonly string[];
  /** Các ví dụ, khoá chuỗi trong `biology.disorders.<id>.examples` */
  examples: readonly string[];
};

export const DISORDERS: readonly Disorder[] = [
  {
    id: 'allergy',
    cells: ['mast-cell', 'basophil', 'eosinophil', 'b-cell'],
    examples: ['hayFever', 'food', 'asthma', 'anaphylaxis'],
  },
  {
    id: 'autoimmunity',
    cells: ['cytotoxic-t', 'helper-t', 'b-cell'],
    examples: ['type1', 'rheumatoid', 'lupus', 'ms'],
  },
  {
    id: 'deficiency',
    cells: ['helper-t', 'b-cell', 'neutrophil'],
    examples: ['hiv', 'scid', 'drugs', 'age'],
  },
  {
    id: 'storm',
    cells: ['macrophage', 'neutrophil', 'helper-t'],
    examples: ['sepsis', 'cytokine'],
  },
];

/* ---------- HIV và tế bào T hỗ trợ (CD4) ---------- */

/** Ngưỡng chẩn đoán AIDS: dưới 200 tế bào CD4 trong mỗi µL máu */
export const AIDS_CD4 = 200;
/** Khoảng bình thường ở người lớn (tế bào/µL) */
export const NORMAL_CD4: readonly [number, number] = [500, 1500];
export const CD4_YEARS = 15;
export const CD4_STEP = 0.05;

const BASE = 1000;
const ACUTE_LOW = 550;
const SETPOINT = 800;
/** Mức giảm mỗi năm trong giai đoạn không triệu chứng; khoảng 9 năm thì xuống dưới 200 */
const DECLINE = 68;
const FLOOR = 20;
/** Thuốc kháng virus (ART): số CD4 hồi lại dần về mức này */
const ART_TARGET = 750;
const ART_TAU = 2.5;

/** Số CD4 khi không điều trị (mô hình minh hoạ theo đường cong kinh điển của Pantaleo, 1993) */
function untreated(t: number): number {
  if (t <= 0) return BASE;
  if (t < 0.1) return BASE - (BASE - ACUTE_LOW) * (t / 0.1);
  if (t < 0.5) return ACUTE_LOW + (SETPOINT - ACUTE_LOW) * ((t - 0.1) / 0.4);
  return Math.max(FLOOR, SETPOINT - DECLINE * (t - 0.5));
}

/** Số tế bào CD4/µL ở năm `t` sau khi nhiễm; `artStart` là năm bắt đầu uống thuốc (null: không) */
export function cd4At(t: number, artStart: number | null): number {
  if (artStart === null || t <= artStart) return untreated(t);
  const c0 = untreated(artStart);
  const target = Math.max(c0, ART_TARGET);
  return c0 + (target - c0) * (1 - Math.exp(-(t - artStart) / ART_TAU));
}

export type Cd4Point = { year: number; cd4: number };

export function cd4Course(artStart: number | null, years = CD4_YEARS): Cd4Point[] {
  const n = Math.round(years / CD4_STEP);
  return Array.from({ length: n + 1 }, (_, i) => {
    const year = Math.round(i * CD4_STEP * 100) / 100;
    return { year, cd4: Math.round(cd4At(year, artStart)) };
  });
}

/** Năm đầu tiên số CD4 xuống dưới ngưỡng AIDS, null nếu không bao giờ */
export function aidsYear(course: readonly Cd4Point[]): number | null {
  return course.find((p) => p.cd4 < AIDS_CD4)?.year ?? null;
}
