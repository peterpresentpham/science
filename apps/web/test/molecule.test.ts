import { describe, expect, it } from 'vitest';

import {
  addRing,
  attachGroup,
  BOND_PX,
  chargeText,
  countFromMolblock,
  freeDirection,
  fromMolblock,
  hillFormula,
  type Mol2D,
  netCharge,
  nextId,
  toMolblock,
  toSvg,
} from '../src/lib/builder/molecule';

const ethanol = (): Mol2D => ({
  atoms: [
    { id: 1, el: 'C', x: 100, y: 100 },
    { id: 2, el: 'C', x: 142, y: 124 },
    { id: 5, el: 'O', x: 184, y: 100 },
  ],
  bonds: [
    { a: 1, b: 2, order: 1 },
    { a: 2, b: 5, order: 1 },
  ],
});

describe('molblock', () => {
  it('toMolblock → fromMolblock giữ nguyên nguyên tử, liên kết, bậc liên kết', () => {
    const back = fromMolblock(toMolblock(ethanol()));
    expect(back.atoms.map((a) => a.el)).toEqual(['C', 'C', 'O']);
    expect(back.bonds).toEqual([
      { a: 1, b: 2, order: 1 },
      { a: 2, b: 3, order: 1 },
    ]);
  });

  it('giữ bậc đôi, bậc ba và điện tích', () => {
    const m: Mol2D = {
      atoms: [
        { id: 1, el: 'C', x: 0, y: 0 },
        { id: 2, el: 'O', x: 40, y: 0, charge: -1 },
        { id: 3, el: 'N', x: 80, y: 0, charge: 1 },
      ],
      bonds: [
        { a: 1, b: 2, order: 2 },
        { a: 2, b: 3, order: 3 },
      ],
    };
    const back = fromMolblock(toMolblock(m));
    expect(back.bonds.map((b) => b.order)).toEqual([2, 3]);
    expect(back.atoms.map((a) => a.charge ?? 0)).toEqual([0, -1, 1]);
    expect(netCharge(back)).toBe(0);
  });

  it('giữ hình dạng tương đối sau khi dời về giữa khung', () => {
    const m = ethanol();
    const back = fromMolblock(toMolblock(m));
    expect(back.atoms[1]!.x - back.atoms[0]!.x).toBeCloseTo(m.atoms[1]!.x - m.atoms[0]!.x, 1);
    expect(back.atoms[1]!.y - back.atoms[0]!.y).toBeCloseTo(m.atoms[1]!.y - m.atoms[0]!.y, 1);
  });

  it('đếm nguyên tử theo ký hiệu', () => {
    expect([...countFromMolblock(toMolblock(ethanol()))]).toEqual([
      ['C', 2],
      ['O', 1],
    ]);
  });

  it('nextId lấy số lớn nhất cộng một', () => {
    expect(nextId(ethanol())).toBe(6);
    expect(nextId({ atoms: [], bonds: [] })).toBe(1);
  });
});

describe('công thức Hill và điện tích', () => {
  it('có C: C, H rồi theo chữ cái', () => {
    expect(
      hillFormula(
        new Map([
          ['O', 1],
          ['H', 6],
          ['C', 2],
        ])
      )
    ).toBe('C2H6O');
    expect(
      hillFormula(
        new Map([
          ['N', 1],
          ['H', 3],
        ])
      )
    ).toBe('H3N');
  });

  it('không có C: chỉ theo chữ cái', () => {
    expect(
      hillFormula(
        new Map([
          ['Na', 1],
          ['Cl', 1],
        ])
      )
    ).toBe('ClNa');
    expect(
      hillFormula(
        new Map([
          ['O', 2],
          ['H', 2],
        ])
      )
    ).toBe('H2O2');
  });

  it('chargeText và netCharge', () => {
    expect(chargeText(0)).toBe('');
    expect(chargeText(1)).toBe('+');
    expect(chargeText(-1)).toBe('−');
    expect(chargeText(2)).toBe('2+');
    expect(chargeText(-2)).toBe('2−');
    expect(netCharge(ethanol())).toBe(0);
  });
});

describe('thao tác dựng', () => {
  it('addRing benzen: 6 C, 6 liên kết, 3 liên kết đôi xen kẽ', () => {
    const m = addRing({ atoms: [], bonds: [] }, 6, true);
    expect(m.atoms).toHaveLength(6);
    expect(m.bonds).toHaveLength(6);
    expect(m.bonds.filter((b) => b.order === 2)).toHaveLength(3);
  });

  it('addRing xyclohexan/xyclopentan: toàn liên kết đơn; vòng 5 cạnh không có đôi', () => {
    expect(addRing({ atoms: [], bonds: [] }, 6, false).bonds.every((b) => b.order === 1)).toBe(
      true
    );
    expect(addRing({ atoms: [], bonds: [] }, 5, true).bonds.every((b) => b.order === 1)).toBe(true);
  });

  it('addRing đặt vòng bên phải phân tử có sẵn, không đè lên', () => {
    const base = ethanol();
    const m = addRing(base, 6, false);
    const maxOld = Math.max(...base.atoms.map((a) => a.x));
    const newAtoms = m.atoms.slice(base.atoms.length);
    expect(Math.min(...newAtoms.map((a) => a.x))).toBeGreaterThan(maxOld);
  });

  it('attachGroup: nhóm cooh thêm 3 nguyên tử và 3 liên kết, nối với nguyên tử gốc', () => {
    const m = attachGroup(ethanol(), 1, 'cooh');
    expect(m.atoms).toHaveLength(6);
    expect(m.bonds).toHaveLength(5);
    const newBonds = m.bonds.slice(2);
    expect(newBonds.some((b) => b.a === 1)).toBe(true);
    expect(newBonds.filter((b) => b.order === 2)).toHaveLength(1);
  });

  it('attachGroup nitro: tổng điện tích bằng 0', () => {
    expect(netCharge(attachGroup(ethanol(), 1, 'nitro'))).toBe(0);
  });

  it('attachGroup với nguyên tử không tồn tại hoặc nhóm lạ: không đổi', () => {
    const m = ethanol();
    expect(attachGroup(m, 999, 'oh')).toBe(m);
    expect(attachGroup(m, 1, 'khong-co')).toBe(m);
  });

  it('nhóm gắn cách nguyên tử gốc đúng một độ dài liên kết', () => {
    const m = attachGroup({ atoms: [{ id: 1, el: 'C', x: 50, y: 50 }], bonds: [] }, 1, 'oh');
    expect(Math.hypot(m.atoms[1]!.x - 50, m.atoms[1]!.y - 50)).toBeCloseTo(BOND_PX, 5);
  });

  it('freeDirection: không liên kết thì 0; có liên kết thì hướng ngược lại', () => {
    expect(freeDirection({ atoms: [{ id: 1, el: 'C', x: 0, y: 0 }], bonds: [] }, 1)).toBe(0);
    const m: Mol2D = {
      atoms: [
        { id: 1, el: 'C', x: 0, y: 0 },
        { id: 2, el: 'C', x: 40, y: 0 },
      ],
      bonds: [{ a: 1, b: 2, order: 1 }],
    };
    expect(Math.abs(freeDirection(m, 1))).toBeCloseTo(Math.PI, 5);
    expect(freeDirection(m, 2)).toBeCloseTo(0, 5);
  });
});

describe('toSvg', () => {
  it('trả SVG độc lập có nhãn dị tố và kích thước dương', () => {
    const out = toSvg(ethanol());
    expect(out.svg.startsWith('<svg')).toBe(true);
    expect(out.svg).toContain('>O<');
    expect(out.width).toBeGreaterThan(0);
    expect(out.height).toBeGreaterThan(0);
  });
});
