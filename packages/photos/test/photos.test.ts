import { describe, expect, it } from 'vitest';

import { findPhoto, getPhoto, PHOTO_SETS, PHOTO_WIDTHS, PHOTOS } from '../src';

describe('photos', () => {
  it.each(PHOTO_SETS)('%s: unique ids, credits and sizes', (set) => {
    const list = PHOTOS[set];
    expect(new Set(list.map((p) => p.id)).size).toBe(list.length);
    for (const p of list) {
      expect(p.author.length).toBeGreaterThan(0);
      expect(p.sourceUrl).toMatch(
        /^https:\/\/(commons\.wikimedia\.org\/wiki\/File:|www\.inaturalist\.org\/photos\/)/
      );
      expect(Math.max(p.w, p.h)).toBeLessThanOrEqual(PHOTO_WIDTHS.large);
    }
  });

  it('has a card and a sky photo for all 12 signs', () => {
    expect(PHOTOS.signs.filter((p) => p.id.startsWith('card-'))).toHaveLength(12);
    expect(PHOTOS.signs.filter((p) => p.id.startsWith('sky-'))).toHaveLength(12);
  });

  it('separates optional from required photos', () => {
    expect(findPhoto('cells', 'memory-cell')).toBeUndefined();
    expect(() => getPhoto('cells', 'memory-cell')).toThrow();
    expect(getPhoto('plants', 'pothos').license).toBe('CC BY-SA 4.0');
  });
});
