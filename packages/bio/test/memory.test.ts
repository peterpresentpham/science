import { describe, expect, it } from 'vitest';

import {
  antibodiesAt,
  CELL_BY_SLUG,
  type Exposure,
  IMMUNE_CELLS,
  infectionCourse,
  isStem,
  LINEAGE_EDGES,
  lineageNodes,
  lineagePath,
  nodeExists,
  STEM_NODES,
} from '../src';

const total = (ex: readonly Exposure[], day: number) => {
  const a = antibodiesAt(ex, day);
  return a.igm + a.igg;
};

describe('đáp ứng lần 1 và lần 2', () => {
  const once: Exposure[] = [{ day: 0, kind: 'infection' }];
  const twice: Exposure[] = [...once, { day: 90, kind: 'infection' }];

  it('trước khi gặp mầm bệnh thì không có kháng thể', () => {
    expect(total(once, 0)).toBe(0);
    expect(total(once, -5)).toBe(0);
  });

  it('lần 1: IgM lên trước IgG', () => {
    const firstAbove = (k: 'igm' | 'igg') => {
      for (let d = 0; d < 40; d += 0.5) if (antibodiesAt(once, d)[k] > 0.2) return d;
      return Infinity;
    };
    expect(firstAbove('igm')).toBeLessThan(firstAbove('igg'));
  });

  it('lần 2 nhanh hơn và cao hơn nhiều lần, chủ yếu IgG', () => {
    const peak = (ex: Exposure[], from: number) => {
      let best = { day: 0, v: 0 };
      for (let d = 0; d <= 40; d += 0.5) {
        const v = total(ex, from + d);
        if (v > best.v) best = { day: d, v };
      }
      return best;
    };
    const p1 = peak(once, 0);
    const p2 = peak(twice, 90);
    expect(p2.day).toBeLessThan(p1.day);
    expect(p2.v).toBeGreaterThan(p1.v * 5);
    const at = antibodiesAt(twice, 90 + p2.day);
    expect(at.igg).toBeGreaterThan(at.igm * 10);
  });

  it('kháng thể giảm dần nhưng còn mức nền nhiều năm sau', () => {
    expect(total(once, 365)).toBeLessThan(total(once, 20));
    expect(total(once, 5 * 365)).toBeGreaterThan(0);
  });

  it('lần nhiễm đầu gây ốm; lần sau và sau vaccine thì không', () => {
    const first = infectionCourse(once, 0, 60)!;
    expect(first.sickDays).toBeGreaterThan(3);
    expect(first.clearedDay).not.toBeNull();
    const second = infectionCourse(twice, 1, 60)!;
    expect(second.sickDays).toBe(0);
    expect(second.peakLog10).toBeLessThan(first.peakLog10);
    const vaccinated: Exposure[] = [
      { day: 0, kind: 'vaccine' },
      { day: 3650, kind: 'infection' },
    ];
    expect(infectionCourse(vaccinated, 0, 60)).toBeNull();
    expect(infectionCourse(vaccinated, 1, 60)!.sickDays).toBe(0);
  });
});

describe('cây biệt hoá', () => {
  it('mọi nút có thật, mọi tế bào miễn dịch đều có trên cây', () => {
    for (const id of lineageNodes()) expect(nodeExists(id), id).toBe(true);
    const onTree = new Set(lineageNodes());
    for (const c of IMMUNE_CELLS) expect(onTree.has(c.slug), c.slug).toBe(true);
    for (const n of STEM_NODES) expect(onTree.has(n.id), n.id).toBe(true);
  });

  it('mọi đường đều bắt đầu từ tế bào gốc và khớp dòng', () => {
    for (const c of IMMUNE_CELLS) {
      const path = lineagePath(c.slug);
      expect(path[0], c.slug).toBe('hsc');
      expect(path, c.slug).toContain(`${c.lineage}-progenitor`);
    }
  });

  it('mỗi tế bào chỉ có một cạnh chính đi vào', () => {
    const into = new Map<string, number>();
    for (const e of LINEAGE_EDGES.filter((e) => !e.secondary))
      into.set(e.to, (into.get(e.to) ?? 0) + 1);
    for (const [id, n] of into) expect(n, id).toBe(1);
  });

  it('T chín ở tuyến ức', () => {
    for (const slug of ['helper-t', 'cytotoxic-t']) {
      const e = LINEAGE_EDGES.find((e) => e.to === slug)!;
      expect(e.site).toBe('thymus');
      expect(CELL_BY_SLUG.get(slug)!.branch).toBe('adaptive');
    }
    expect(isStem('hsc')).toBe(true);
    expect(isStem('neutrophil')).toBe(false);
  });
});
