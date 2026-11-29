import { describe, expect, it } from 'vitest';

import {
  attackShare,
  BLOOD_TYPES,
  bloodId,
  bloodLabel,
  DISEASE_PRESETS,
  HERD_POPULATION,
  herdCounts,
  herdThreshold,
  outbreakCurve,
  parseBloodId,
  plasmaAntibodies,
  redCellAntigens,
  simulateHerd,
  transfuseRedCells,
} from '../src';

describe('miễn dịch cộng đồng', () => {
  it('ngưỡng 1 − 1/R0', () => {
    expect(herdThreshold(15)).toBeCloseTo(0.933, 3);
    expect(herdThreshold(2)).toBe(0.5);
    expect(herdThreshold(0.8)).toBe(0);
  });

  it('cùng tham số cho cùng kết quả; dân số không đổi', () => {
    const a = simulateHerd({ r0: 3, coverage: 0.4, seed: 9 });
    const b = simulateHerd({ r0: 3, coverage: 0.4, seed: 9 });
    expect(a.infected).toBe(b.infected);
    for (const f of a.frames) expect(f).toHaveLength(HERD_POPULATION);
    expect(a.vaccinated).toBe(160);
    expect(herdCounts(a.frames.at(-1)!).I).toBe(0);
    expect(a.infected + a.spared + a.vaccinated).toBe(HERD_POPULATION);
  });

  it('người đã tiêm không bao giờ bị nhiễm', () => {
    const r = simulateHerd({ r0: 15, coverage: 0.5, seed: 3 });
    const first = r.frames[0]!;
    for (const f of r.frames)
      f.forEach((s, i) => {
        if (first[i] === 'V') expect(s).toBe('V');
      });
  });

  it('R0 dưới 1 thì dịch tắt nhanh', () => {
    for (let seed = 1; seed <= 10; seed++)
      expect(attackShare(simulateHerd({ r0: 0.8, coverage: 0, seed }))).toBeLessThan(0.05);
  });

  it('dưới ngưỡng dịch lan rộng, trên ngưỡng dịch nhỏ hẳn', () => {
    for (const p of DISEASE_PRESETS.filter((p) => p.r0 >= 2.5)) {
      const t = herdThreshold(p.r0);
      const [below, above] = outbreakCurve(p.r0, [Math.max(0, t - 0.3), Math.min(1, t + 0.05)]);
      expect(below!.share, p.id).toBeGreaterThan(0.3);
      expect(above!.share, p.id).toBeLessThan(0.15);
    }
  });

  it('R0 của mỗi bệnh nằm trong khoảng đã ghi', () => {
    for (const p of DISEASE_PRESETS) {
      expect(p.r0).toBeGreaterThanOrEqual(p.range[0]);
      expect(p.r0).toBeLessThanOrEqual(p.range[1]);
    }
  });
});

describe('nhóm máu', () => {
  const t = (id: string) => parseBloodId(id)!;

  it('8 nhóm, nhãn và id đọc lại được', () => {
    expect(BLOOD_TYPES).toHaveLength(8);
    for (const b of BLOOD_TYPES) expect(parseBloodId(bloodId(b))).toEqual(b);
    expect(bloodLabel(t('ABpos'))).toBe('AB+');
  });

  it('kháng nguyên và kháng thể', () => {
    expect(redCellAntigens(t('Oneg'))).toEqual([]);
    expect(redCellAntigens(t('ABpos'))).toEqual(['A', 'B', 'D']);
    expect(plasmaAntibodies(t('Opos'))).toEqual(['A', 'B']);
    expect(plasmaAntibodies(t('ABneg'))).toEqual([]);
  });

  it('O− cho được mọi nhóm, AB+ nhận được từ mọi nhóm (hồng cầu)', () => {
    for (const b of BLOOD_TYPES) {
      expect(transfuseRedCells(t('Oneg'), b).result).toBe('ok');
      expect(transfuseRedCells(b, t('ABpos')).result).toBe('ok');
    }
  });

  it('lệch ABO thì vón; chỉ lệch Rh thì gây mẫn cảm', () => {
    expect(transfuseRedCells(t('Apos'), t('Opos'))).toEqual({
      result: 'agglutinate',
      clash: ['A'],
    });
    expect(transfuseRedCells(t('ABneg'), t('Aneg')).clash).toEqual(['B']);
    expect(transfuseRedCells(t('Opos'), t('Oneg')).result).toBe('sensitize');
    expect(transfuseRedCells(t('Aneg'), t('Apos')).result).toBe('ok');
  });
});
