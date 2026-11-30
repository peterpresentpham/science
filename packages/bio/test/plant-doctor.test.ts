import { describe, expect, it } from 'vitest';

import { diagnosePlant, PLANT_CAUSES, PLANT_CLUE_IDS, PLANT_MYTHS } from '../src';

describe('plant doctor', () => {
  it('says nothing without clues', () => {
    expect(diagnosePlant([])).toEqual([]);
  });
  it('tells thirsty and overwatered drooping plants apart by the soil', () => {
    expect(diagnosePlant(['drooping', 'boneDry'])[0]!.cause).toBe('underwatering');
    expect(diagnosePlant(['drooping', 'soggy'])[0]!.cause).toBe('overwatering');
  });
  it('can reach every cause, ignores repeats and sorts by score', () => {
    const reached = new Set(PLANT_CLUE_IDS.flatMap((c) => diagnosePlant([c]).map((d) => d.cause)));
    expect(reached.size).toBe(PLANT_CAUSES.length);
    expect(diagnosePlant(['leggy', 'leggy'])).toEqual(diagnosePlant(['leggy']));
    const all = diagnosePlant(PLANT_CLUE_IDS).map((d) => d.score);
    expect(all).toEqual([...all].sort((a, b) => b - a));
  });
  it('mixes myths and facts with unique ids', () => {
    expect(new Set(PLANT_MYTHS.map((m) => m.id)).size).toBe(PLANT_MYTHS.length);
    expect(new Set(PLANT_MYTHS.map((m) => m.verdict)).size).toBe(2);
  });
});
