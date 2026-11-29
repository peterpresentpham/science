import type { Localized } from './cells';
import { seeded } from './random';

/* ---------- Cấu trúc IgG (PDB 1HZH) ---------- */

/**
 * Các vùng của kháng thể IgG1 người b12 trong file PDB 1HZH (Saphire et al. 2001, Science 293:1155).
 * Chuỗi nặng H, K đánh số Kabat (vùng biến đổi kết thúc ở 113, CH1 bắt đầu bằng "ASTKGP" ở 114);
 * chuỗi nhẹ kappa L, M (vùng biến đổi tới 107, vùng hằng định bắt đầu bằng "RTVAAP" ở 108).
 */
export type ChainKind = 'heavy' | 'light';
export type DomainId = 'VH' | 'CH1' | 'hinge' | 'CH2' | 'CH3' | 'VL' | 'CL';
export type PartId = 'fab' | 'hinge' | 'fc';

export interface DomainRange {
  id: DomainId;
  chain: ChainKind;
  from: number;
  to: number;
  variable: boolean;
  part: PartId;
}

export const IGG_CHAINS: Record<ChainKind, readonly string[]> = {
  heavy: ['H', 'K'],
  light: ['L', 'M'],
};

export const IGG_DOMAINS: readonly DomainRange[] = [
  { id: 'VH', chain: 'heavy', from: 1, to: 113, variable: true, part: 'fab' },
  { id: 'CH1', chain: 'heavy', from: 114, to: 225, variable: false, part: 'fab' },
  { id: 'hinge', chain: 'heavy', from: 226, to: 243, variable: false, part: 'hinge' },
  { id: 'CH2', chain: 'heavy', from: 244, to: 360, variable: false, part: 'fc' },
  { id: 'CH3', chain: 'heavy', from: 361, to: 478, variable: false, part: 'fc' },
  { id: 'VL', chain: 'light', from: 1, to: 107, variable: true, part: 'fab' },
  { id: 'CL', chain: 'light', from: 108, to: 214, variable: false, part: 'fab' },
];

export const IGG_STRUCTURE = { pdb: '1HZH', file: '1hzh.pdb' } as const;

/* ---------- Năm lớp kháng thể ---------- */

export type AntibodyClassId = 'IgG' | 'IgA' | 'IgM' | 'IgD' | 'IgE';

export interface AntibodyClass {
  id: AntibodyClassId;
  /** Số "chữ Y" ghép lại: 1 đơn phân, 2 nhị phân (IgA tiết), 5 ngũ phân (IgM) */
  units: 1 | 2 | 5;
  /** Tỉ lệ điển hình trong tổng kháng thể ở huyết thanh người lớn (%) */
  serumShare: number;
  /** Thời gian bán huỷ trong máu (ngày), giá trị điển hình */
  halfLifeDays: number;
  role: Localized;
  where: Localized;
  fact: Localized;
}

/**
 * Nguồn: OpenStax A&P 2e, mục 21.3 (bảng các lớp kháng thể); Wikipedia "Antibody",
 * "Immunoglobulin E". Tỉ lệ và thời gian bán huỷ là giá trị điển hình, khác nhau giữa các tài liệu.
 */
export const ANTIBODY_CLASSES: readonly AntibodyClass[] = [
  {
    id: 'IgG',
    units: 1,
    serumShare: 75,
    halfLifeDays: 21,
    role: {
      vi: 'Kháng thể chính của lần gặp thứ hai: bám lên mầm bệnh, đánh dấu cho đại thực bào nuốt, trung hoà độc tố.',
      en: 'The main antibody of a second encounter: coats germs, tags them for macrophages, neutralises toxins.',
    },
    where: { vi: 'Máu và dịch mô', en: 'Blood and tissue fluid' },
    fact: {
      vi: 'Là lớp duy nhất đi qua nhau thai, nên em bé sinh ra đã có sẵn kháng thể của mẹ trong vài tháng đầu.',
      en: 'The only class that crosses the placenta, so newborns carry their mother’s antibodies for the first few months.',
    },
  },
  {
    id: 'IgA',
    units: 2,
    serumShare: 15,
    halfLifeDays: 6,
    role: {
      vi: 'Canh gác các bề mặt ẩm: giữ mầm bệnh không bám được vào niêm mạc.',
      en: 'Guards moist surfaces: stops germs from sticking to mucous membranes.',
    },
    where: {
      vi: 'Nước bọt, nước mắt, niêm mạc ruột và đường thở, sữa mẹ',
      en: 'Saliva, tears, gut and airway linings, breast milk',
    },
    fact: {
      vi: 'Tính cả lượng tiết ra niêm mạc, cơ thể làm IgA nhiều hơn mọi lớp khác cộng lại.',
      en: 'Counting what is secreted onto mucous membranes, the body makes more IgA than all other classes combined.',
    },
  },
  {
    id: 'IgM',
    units: 5,
    serumShare: 8,
    halfLifeDays: 5,
    role: {
      vi: 'Lớp lên đầu tiên trong lần gặp đầu: năm chữ Y ghép lại, bắt dính nhiều mầm bệnh cùng lúc.',
      en: 'The first class to appear in a first encounter: five Ys joined together grab many germs at once.',
    },
    where: { vi: 'Chủ yếu trong máu', en: 'Mostly in the blood' },
    fact: {
      vi: 'Lớn đến mức gần như không ra khỏi mạch máu. Kháng thể nhóm máu A, B chủ yếu là IgM.',
      en: 'So big it barely leaves the blood vessels. The anti-A and anti-B blood-group antibodies are mostly IgM.',
    },
  },
  {
    id: 'IgD',
    units: 1,
    serumShare: 0.5,
    halfLifeDays: 3,
    role: {
      vi: 'Chủ yếu nằm trên bề mặt tế bào B chưa gặp kháng nguyên, làm thụ thể.',
      en: 'Mostly sits on the surface of B cells that haven’t met an antigen yet, acting as a receptor.',
    },
    where: { vi: 'Bề mặt tế bào B', en: 'B-cell surfaces' },
    fact: {
      vi: 'Vai trò của IgD tự do trong máu vẫn chưa được hiểu rõ.',
      en: 'What free IgD in the blood does is still not well understood.',
    },
  },
  {
    id: 'IgE',
    units: 1,
    serumShare: 0.002,
    halfLifeDays: 2,
    role: {
      vi: 'Gắn lên dưỡng bào; khi gặp đúng thứ nó nhận ra, dưỡng bào xả histamin. Chống giun sán, và là thủ phạm của dị ứng.',
      en: 'Sits on mast cells; when it meets its target, the mast cell releases histamine. Fights parasitic worms, and drives allergies.',
    },
    where: { vi: 'Gắn trên dưỡng bào, bạch cầu ưa kiềm', en: 'Bound to mast cells and basophils' },
    fact: {
      vi: 'Ít nhất trong máu, chỉ cỡ vài phần trăm nghìn tổng kháng thể, nhưng đủ gây một cơn dị ứng.',
      en: 'The rarest in the blood, a few hundred-thousandths of all antibodies, yet enough to cause an allergic reaction.',
    },
  },
];

/* ---------- Chọn lọc dòng ---------- */

/**
 * Mô hình đồ chơi của "khoá và chìa": đầu thụ thể của mỗi tế bào B là một dãy 3 bậc (mỗi bậc cao
 * 0–2), kháng nguyên có mặt khớp là phần bù (2 − bậc). 27 dạng; thật ra có hàng tỉ dạng.
 */
export const SHAPE_STEPS = 3;
export const SHAPE_LEVELS = 3;
export const SHAPE_COUNT = SHAPE_LEVELS ** SHAPE_STEPS;

export const shapeProfile = (shape: number): number[] =>
  Array.from(
    { length: SHAPE_STEPS },
    (_, i) => Math.floor(shape / SHAPE_LEVELS ** i) % SHAPE_LEVELS
  );

/** Mặt kháng nguyên khớp với thụ thể dạng `shape` */
export const complementOf = (shape: number) =>
  shapeProfile(shape).reduce((s, v, i) => s + (SHAPE_LEVELS - 1 - v) * SHAPE_LEVELS ** i, 0);

/** Thụ thể dạng `receptor` có khớp mặt kháng nguyên `epitope` không */
export const fits = (receptor: number, epitope: number) => complementOf(receptor) === epitope;

export interface Antigen {
  id: string;
  epitope: number;
}

/** Bốn kháng nguyên để chọn (mặt kháng nguyên cố định) */
export const ANTIGENS: readonly Antigen[] = [
  { id: 'a', epitope: 5 },
  { id: 'b', epitope: 13 },
  { id: 'c', epitope: 19 },
  { id: 'd', epitope: 24 },
];

export const REPERTOIRE_SIZE = 96;

/** Kho tế bào B "ngây thơ" (chưa gặp kháng nguyên): dạng thụ thể của từng tế bào, có hạt giống */
export function naiveRepertoire(n = REPERTOIRE_SIZE, seed = 3): number[] {
  const rnd = seeded(seed);
  return Array.from({ length: n }, () => Math.floor(rnd() * SHAPE_COUNT));
}

/** Tế bào B khởi động sau khoảng một ngày, rồi phân chia khoảng hai lần mỗi ngày */
const CLONE_LAG_DAYS = 1;
const DIVISIONS_PER_DAY = 2;

/** Số tế bào sinh ra từ một tế bào B khớp sau `day` ngày */
export const cloneSize = (day: number) =>
  Math.round(2 ** (DIVISIONS_PER_DAY * Math.max(0, day - CLONE_LAG_DAYS)));

/** Phần lớn dòng con thành tương bào (làm kháng thể), một phần nhỏ thành tế bào nhớ */
export const MEMORY_FRACTION = 0.1;

/* ---------- V(D)J ---------- */

/**
 * Số đoạn gen chức năng ở người (giá trị điển hình; IMGT ghi khoảng: V nặng 38–46, D 23, J 6;
 * V kappa 34–38, J kappa 5; V lambda 29–33, J lambda 4–5). Nguồn: Wikipedia "V(D)J recombination",
 * IMGT Repertoire.
 */
export const VDJ_SEGMENTS = {
  heavy: { V: 40, D: 23, J: 6 },
  kappa: { V: 35, J: 5 },
  lambda: { V: 30, J: 4 },
} as const;

/** Số tổ hợp chỉ tính cách ghép đoạn gen (chưa tính chỗ nối) */
export function combinatorialDiversity() {
  const h = VDJ_SEGMENTS.heavy;
  const heavy = h.V * h.D * h.J;
  const light =
    VDJ_SEGMENTS.kappa.V * VDJ_SEGMENTS.kappa.J + VDJ_SEGMENTS.lambda.V * VDJ_SEGMENTS.lambda.J;
  return { heavy, light, pairs: heavy * light };
}

/**
 * Chỗ nối giữa các đoạn bị cắt thêm, bớt vài nucleotide ngẫu nhiên, nhân số khả năng lên rất nhiều.
 * Tài liệu thường ước tính tổng số kháng thể khả dĩ cỡ 10¹¹ trở lên; con số chính xác còn tranh luận.
 */
export const ESTIMATED_REPERTOIRE_LOG10 = 11;

export interface Rearrangement {
  heavy: { V: number; D: number; J: number };
  light: { locus: 'kappa' | 'lambda'; V: number; J: number };
}

/** Một lần ghép ngẫu nhiên (số thứ tự đoạn tính từ 1) */
export function rearrange(rnd: () => number): Rearrangement {
  const pick = (n: number) => 1 + Math.floor(rnd() * n);
  const h = VDJ_SEGMENTS.heavy;
  const lightCombos = combinatorialDiversity().light;
  const kappaShare = (VDJ_SEGMENTS.kappa.V * VDJ_SEGMENTS.kappa.J) / lightCombos;
  const locus = rnd() < kappaShare ? 'kappa' : 'lambda';
  const l = VDJ_SEGMENTS[locus];
  return {
    heavy: { V: pick(h.V), D: pick(h.D), J: pick(h.J) },
    light: { locus, V: pick(l.V), J: pick(l.J) },
  };
}
