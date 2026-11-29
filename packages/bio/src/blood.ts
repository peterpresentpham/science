/**
 * Nhóm máu ABO và Rh. Hồng cầu mang kháng nguyên A, B (tuỳ nhóm) và D (Rh dương). Huyết tương có sẵn
 * kháng thể chống A, chống B mà mình không có (chủ yếu IgM, hình thành từ nhỏ). Kháng thể chống D thì
 * không có sẵn: chỉ hình thành sau khi người Rh âm tiếp xúc với hồng cầu Rh dương.
 * Nguồn: OpenStax A&P 2e, mục 18.6 (Blood Typing); Wikipedia "Blood type".
 */

export type Abo = 'O' | 'A' | 'B' | 'AB';
export type BloodAntigen = 'A' | 'B' | 'D';

export interface BloodType {
  abo: Abo;
  rh: boolean;
}

export const ABO_GROUPS: readonly Abo[] = ['O', 'A', 'B', 'AB'];
export const BLOOD_TYPES: readonly BloodType[] = ABO_GROUPS.flatMap((abo) => [
  { abo, rh: false },
  { abo, rh: true },
]);

export const bloodLabel = (b: BloodType) => `${b.abo}${b.rh ? '+' : '−'}`;
export const bloodId = (b: BloodType) => `${b.abo}${b.rh ? 'pos' : 'neg'}`;
export const parseBloodId = (id: string | null): BloodType | null =>
  BLOOD_TYPES.find((b) => bloodId(b) === id) ?? null;

export function redCellAntigens(b: BloodType): BloodAntigen[] {
  const out: BloodAntigen[] = [];
  if (b.abo === 'A' || b.abo === 'AB') out.push('A');
  if (b.abo === 'B' || b.abo === 'AB') out.push('B');
  if (b.rh) out.push('D');
  return out;
}

/** Kháng thể có sẵn trong huyết tương (không tính chống D, vì chỉ có sau khi bị mẫn cảm) */
export function plasmaAntibodies(b: BloodType): ('A' | 'B')[] {
  const own = redCellAntigens(b);
  return (['A', 'B'] as const).filter((a) => !own.includes(a));
}

/**
 * Kết quả khi truyền hồng cầu của người cho sang người nhận:
 * - `ok`: hợp
 * - `agglutinate`: kháng thể chống A/B có sẵn của người nhận bám vào hồng cầu người cho, làm chúng vón lại
 * - `sensitize`: chỉ lệch Rh (người nhận Rh âm, người cho Rh dương). Lần đầu thường chưa vón ngay, nhưng
 *   người nhận sẽ tạo kháng thể chống D, lần sau thì phản ứng. Vì vậy vẫn tránh.
 */
export type TransfusionResult = 'ok' | 'agglutinate' | 'sensitize';

export function transfuseRedCells(
  donor: BloodType,
  recipient: BloodType
): {
  result: TransfusionResult;
  /** Các kháng nguyên của người cho mà người nhận có kháng thể sẵn */
  clash: ('A' | 'B')[];
} {
  const antibodies = plasmaAntibodies(recipient);
  const clash = redCellAntigens(donor).filter((a): a is 'A' | 'B' =>
    antibodies.includes(a as 'A' | 'B')
  );
  if (clash.length) return { result: 'agglutinate', clash };
  if (donor.rh && !recipient.rh) return { result: 'sensitize', clash };
  return { result: 'ok', clash };
}
