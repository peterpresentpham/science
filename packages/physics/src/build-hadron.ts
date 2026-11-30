/** Dựng hadron: ghép quark, kiểm điều kiện không màu, tính điện tích và tìm trong danh sách hadron. */
import { type Hadron, HADRONS } from './hadrons';
import { type Fraction, PARTICLE_BY_SLUG } from './particles';

/** Quark top phân rã trước khi kịp tạo hadron nên không có ở đây */
export const BUILD_QUARKS = ['up', 'down', 'strange', 'charm', 'bottom'] as const;
export const ANTI = 'anti-';
export const MAX_QUARKS = 3;

const isAnti = (q: string) => q.startsWith(ANTI);
const base = (q: string) => (isAnti(q) ? q.slice(ANTI.length) : q);

/** Điện tích của một quark hoặc phản quark, tính theo phần ba của e */
export function quarkThirds(q: string): number {
  const { n, d }: Fraction = PARTICLE_BY_SLUG.get(base(q))!.charge;
  return ((isAnti(q) ? -1 : 1) * n * 3) / d;
}

export type Combination =
  | { kind: 'incomplete' }
  /** Không thể không màu, ví dụ hai quark */
  | { kind: 'coloured' }
  | {
      kind: 'baryon' | 'antibaryon' | 'meson';
      /** Điện tích theo e, luôn là số nguyên */
      charge: number;
      /** Hadron trong danh sách có đúng thành phần này. Cùng thành phần vẫn có thể có hadron khác. */
      known: Hadron | null;
    };

export function combineQuarks(quarks: readonly string[]): Combination {
  const anti = quarks.filter(isAnti).length;
  const kind =
    quarks.length === 3 && anti === 0
      ? 'baryon'
      : quarks.length === 3 && anti === 3
        ? 'antibaryon'
        : quarks.length === 2 && anti === 1
          ? 'meson'
          : null;
  if (!kind) {
    // Một quark, hoặc hai hạt cùng loại: thêm hạt nữa vẫn có thể thành hadron
    const open = quarks.length < 2 || (quarks.length === 2 && anti !== 1);
    return { kind: open ? 'incomplete' : 'coloured' };
  }
  const key = [...quarks].sort().join();
  return {
    kind,
    // `+ 0` đổi -0 thành 0
    charge: Math.round(quarks.reduce((sum, q) => sum + quarkThirds(q), 0) / 3) + 0,
    known: HADRONS.find((h) => [...h.quarks].sort().join() === key) ?? null,
  };
}
