import reactionsJson from '@science/data/learning/reactions.json';
import type { Reaction } from '@science/data/reaction';
import { describe, expect, it } from 'vitest';

import {
  buildShelf,
  catalystsOf,
  findReaction,
  groupOf,
  needsCatalyst,
  reactionKey,
} from '../src/lib/lab/match';
import { actualSigns, scorePrediction, SIGNS } from '../src/lib/lab/observe';

const reactions = reactionsJson as unknown as Reaction[];
const byId = (id: string) => reactions.find((r) => r.id === id)!;
const formulasOf = (r: Reaction) => r.reactants.map((s) => s.formula);

describe('dữ liệu phản ứng của lab', () => {
  it('có phản ứng và id không trùng', () => {
    expect(reactions.length).toBeGreaterThanOrEqual(50);
    expect(new Set(reactions.map((r) => r.id)).size).toBe(reactions.length);
  });

  it('mỗi tập chất tham gia chỉ ứng với một phản ứng (nếu không, chế độ tự chọn sẽ nhầm)', () => {
    const seen = new Map<string, string>();
    for (const r of reactions) {
      const key = reactionKey(formulasOf(r));
      expect(seen.get(key), `${r.id} trùng tập chất với ${seen.get(key)}`).toBeUndefined();
      seen.set(key, r.id);
    }
  });

  it('đưa đúng chất và điều kiện thì mỗi phản ứng tự tìm lại được chính nó', () => {
    for (const r of reactions) {
      const out = findReaction(reactions, formulasOf(r), {
        heat: r.conditions.heat,
        catalyst: r.conditions.catalyst ?? null,
      });
      expect(out.kind, r.id).toBe('match');
      if (out.kind === 'match') expect(out.reaction.id).toBe(r.id);
    }
  });

  it('thời gian hoạt cảnh dương và có tóm tắt hai ngôn ngữ', () => {
    for (const r of reactions) {
      expect(r.observations.durationSec, r.id).toBeGreaterThan(0);
      expect(r.observations.summary.vi.length, r.id).toBeGreaterThan(0);
      expect(r.observations.summary.en.length, r.id).toBeGreaterThan(0);
    }
  });
});

describe('findReaction', () => {
  it('không phụ thuộc thứ tự chất', () => {
    const a = findReaction(reactions, ['AgNO3', 'NaCl'], { heat: false, catalyst: null });
    const b = findReaction(reactions, ['NaCl', 'AgNO3'], { heat: false, catalyst: null });
    expect(a.kind).toBe('match');
    expect(b).toEqual(a);
  });

  it('không có chất thì none, chất lạ thì none', () => {
    expect(findReaction(reactions, [], { heat: false, catalyst: null }).kind).toBe('none');
    expect(findReaction(reactions, ['NaCl', 'Xx'], { heat: false, catalyst: null }).kind).toBe(
      'none'
    );
    // thiếu một chất của phản ứng cũng không khớp
    expect(findReaction(reactions, ['AgNO3'], { heat: false, catalyst: null }).kind).toBe('none');
  });

  it('phản ứng cần đun nóng: thiếu đun thì báo needsHeat', () => {
    const r = reactions.find((x) => x.conditions.heat)!;
    expect(findReaction(reactions, formulasOf(r), { heat: false, catalyst: null }).kind).toBe(
      'needsHeat'
    );
    expect(
      findReaction(reactions, formulasOf(r), {
        heat: true,
        catalyst: r.conditions.catalyst ?? null,
      }).kind
    ).toBe('match');
  });

  it('phản ứng cần xúc tác (không đun): thiếu hoặc sai xúc tác thì needsCatalyst', () => {
    const r = reactions.find((x) => needsCatalyst(x))!;
    const cat = needsCatalyst(r)!;
    const none = findReaction(reactions, formulasOf(r), { heat: false, catalyst: null });
    expect(none.kind).toBe('needsCatalyst');
    if (none.kind === 'needsCatalyst') expect(none.catalyst).toBe(cat);
    expect(findReaction(reactions, formulasOf(r), { heat: false, catalyst: 'sai' }).kind).toBe(
      'needsCatalyst'
    );
    expect(findReaction(reactions, formulasOf(r), { heat: false, catalyst: cat }).kind).toBe(
      'match'
    );
  });

  it('kmno4-heat: xúc tác chỉ là chi tiết, đun nóng mới quyết định', () => {
    const r = byId('kclo3-heat');
    expect(r.conditions.heat).toBe(true);
    expect(needsCatalyst(r)).toBeNull();
  });
});

describe('kệ hoá chất', () => {
  it('buildShelf gộp theo công thức và đếm số phản ứng dùng', () => {
    const shelf = buildShelf(reactions);
    const formulas = shelf.map((x) => x.formula);
    expect(new Set(formulas).size).toBe(formulas.length);
    const total = reactions.reduce((n, r) => n + r.reactants.length, 0);
    expect(shelf.reduce((n, x) => n + x.uses, 0)).toBe(total);
  });

  it('catalystsOf liệt kê xúc tác không trùng', () => {
    const cats = catalystsOf(reactions);
    expect(new Set(cats).size).toBe(cats.length);
    expect(cats.length).toBeGreaterThan(0);
  });

  it('groupOf theo trạng thái', () => {
    const state = (s: string) => ({ state: s }) as never;
    expect(groupOf(state('aq'))).toBe('solution');
    expect(groupOf(state('s'))).toBe('solid');
    expect(groupOf(state('l'))).toBe('liquid');
    expect(groupOf(state('g'))).toBe('gas');
  });
});

describe('hiện tượng và chấm điểm dự đoán', () => {
  it('AgNO3 + NaCl: kết tủa, không khí', () => {
    const s = actualSigns(byId('agno3-nacl'));
    expect(s.has('precipitate')).toBe(true);
    expect(s.has('gas')).toBe(false);
  });

  it('Mg cháy trong O2: sáng và toả nhiệt, không kết tủa', () => {
    const s = actualSigns(byId('mg-o2'));
    expect(s.has('light')).toBe(true);
    expect(s.has('heat')).toBe(true);
    expect(s.has('precipitate')).toBe(false);
  });

  it('Zn + HCl: có khí', () => {
    expect(actualSigns(byId('zn-hcl')).has('gas')).toBe(true);
  });

  it('mọi phản ứng có ít nhất một hiện tượng quan sát được', () => {
    for (const r of reactions) expect(actualSigns(r).size, r.id).toBeGreaterThan(0);
  });

  it('scorePrediction: đoán đúng hết, sai hết, một phần', () => {
    const actual = new Set(['precipitate', 'heat'] as const);
    expect(scorePrediction(new Set(['precipitate', 'heat']), actual)).toEqual({
      right: SIGNS.length,
      total: SIGNS.length,
    });
    expect(scorePrediction(new Set(['gas', 'color', 'light']), actual).right).toBe(0);
    // đoán thừa "gas": sai đúng một mục
    expect(scorePrediction(new Set(['precipitate', 'heat', 'gas']), actual).right).toBe(
      SIGNS.length - 1
    );
    // không đoán gì: đúng ở các mục không xảy ra
    expect(scorePrediction(new Set(), actual).right).toBe(SIGNS.length - 2);
  });
});
