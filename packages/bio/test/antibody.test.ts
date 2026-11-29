import { describe, expect, it } from 'vitest';

import {
  ANTIBODY_CLASSES,
  ANTIGENS,
  cloneSize,
  combinatorialDiversity,
  complementOf,
  ESTIMATED_REPERTOIRE_LOG10,
  fits,
  IGG_DOMAINS,
  MEMORY_FRACTION,
  naiveRepertoire,
  rearrange,
  seeded,
  SHAPE_COUNT,
  shapeProfile,
  VDJ_SEGMENTS,
} from '../src';

describe('cấu trúc IgG', () => {
  it('các vùng của mỗi chuỗi nối liền, không chồng nhau', () => {
    for (const chain of ['heavy', 'light'] as const) {
      const ds = IGG_DOMAINS.filter((d) => d.chain === chain);
      expect(ds[0]!.from).toBe(1);
      for (let i = 1; i < ds.length; i++) expect(ds[i]!.from).toBe(ds[i - 1]!.to + 1);
    }
  });
  it('chỉ vùng V là biến đổi, và chúng nằm ở Fab', () => {
    const v = IGG_DOMAINS.filter((d) => d.variable).map((d) => d.id);
    expect(v.sort()).toEqual(['VH', 'VL']);
    for (const d of IGG_DOMAINS.filter((d) => d.variable)) expect(d.part).toBe('fab');
  });
});

describe('năm lớp kháng thể', () => {
  it('đủ năm lớp, IgG nhiều nhất, IgE ít nhất', () => {
    expect(ANTIBODY_CLASSES.map((c) => c.id).sort()).toEqual(['IgA', 'IgD', 'IgE', 'IgG', 'IgM']);
    const by = Object.fromEntries(ANTIBODY_CLASSES.map((c) => [c.id, c]));
    const shares = ANTIBODY_CLASSES.map((c) => c.serumShare);
    expect(by.IgG!.serumShare).toBe(Math.max(...shares));
    expect(by.IgE!.serumShare).toBe(Math.min(...shares));
    expect(by.IgM!.units).toBe(5);
    expect(by.IgA!.units).toBe(2);
    expect(by.IgG!.halfLifeDays).toBeGreaterThan(by.IgM!.halfLifeDays);
  });
});

describe('khoá và chìa, chọn lọc dòng', () => {
  it('phần bù của phần bù là chính nó', () => {
    for (let s = 0; s < SHAPE_COUNT; s++) {
      expect(complementOf(complementOf(s))).toBe(s);
      expect(fits(s, complementOf(s))).toBe(true);
      expect(shapeProfile(s)).toHaveLength(3);
    }
  });
  it('mỗi kháng nguyên có ít nhất một tế bào B khớp, nhưng chỉ là thiểu số', () => {
    const rep = naiveRepertoire();
    for (const a of ANTIGENS) {
      const n = rep.filter((r) => fits(r, a.epitope)).length;
      expect(n, a.id).toBeGreaterThan(0);
      expect(n, a.id).toBeLessThan(rep.length / 10);
    }
  });
  it('kho tế bào B giống nhau mỗi lần (có hạt giống)', () => {
    expect(naiveRepertoire()).toEqual(naiveRepertoire());
  });
  it('một tế bào khớp thành hàng nghìn tế bào sau một tuần', () => {
    expect(cloneSize(0)).toBe(1);
    expect(cloneSize(7)).toBeGreaterThan(1000);
    expect(cloneSize(5)).toBeLessThan(cloneSize(7));
    expect(MEMORY_FRACTION).toBeLessThan(0.5);
  });
});

describe('V(D)J', () => {
  it('số tổ hợp cỡ hàng triệu, ít hơn nhiều so với ước tính tổng', () => {
    const d = combinatorialDiversity();
    expect(d.heavy).toBe(VDJ_SEGMENTS.heavy.V * VDJ_SEGMENTS.heavy.D * VDJ_SEGMENTS.heavy.J);
    expect(d.pairs).toBeGreaterThan(1e6);
    expect(Math.log10(d.pairs)).toBeLessThan(ESTIMATED_REPERTOIRE_LOG10);
  });
  it('mỗi lần ghép chọn đoạn hợp lệ', () => {
    const rnd = seeded(42);
    for (let i = 0; i < 200; i++) {
      const r = rearrange(rnd);
      expect(r.heavy.V).toBeGreaterThanOrEqual(1);
      expect(r.heavy.V).toBeLessThanOrEqual(VDJ_SEGMENTS.heavy.V);
      expect(r.heavy.D).toBeLessThanOrEqual(VDJ_SEGMENTS.heavy.D);
      expect(r.light.J).toBeLessThanOrEqual(VDJ_SEGMENTS[r.light.locus].J);
    }
  });
});
