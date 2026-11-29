import { describe, expect, it } from 'vitest';

import { domainOf, DOMAINS, isActiveHref, SHARED_NAV } from '../src/lib/domains';
import en from '../src/messages/en.json';
import vi from '../src/messages/vi.json';

describe('science domains', () => {
  it('maps paths to their domain', () => {
    expect(domainOf('/chemistry')?.id).toBe('chemistry');
    expect(domainOf('/chemistry/element/fe/')?.id).toBe('chemistry');
    expect(domainOf('/physics/particle/up/')?.id).toBe('physics');
    expect(domainOf('/biology/immunity/')?.id).toBe('biology');
    expect(domainOf('/')).toBeNull();
    expect(domainOf('/lessons/redox-reactions/')).toBeNull();
    // "/chemistryx" không thuộc mảng hoá học
    expect(domainOf('/chemistryx')).toBeNull();
  });

  it('marks a domain root active only on that exact page', () => {
    expect(isActiveHref('/chemistry/', '/chemistry')).toBe(true);
    expect(isActiveHref('/chemistry/lab/', '/chemistry')).toBe(false);
    expect(isActiveHref('/chemistry/lab/', '/chemistry/lab')).toBe(true);
    expect(isActiveHref('/chemistry/tools/balance/', '/chemistry/tools')).toBe(true);
    expect(isActiveHref('/', '/')).toBe(true);
    expect(isActiveHref('/learn/', '/')).toBe(false);
  });

  it('every nav item stays inside its domain and has a label in both languages', () => {
    for (const d of DOMAINS) {
      for (const item of d.nav) expect(item.href.startsWith(d.href)).toBe(true);
      for (const m of [vi, en] as Array<Record<string, Record<string, unknown>>>) {
        expect((m.domains![d.id] as Record<string, string>).name).toBeTruthy();
        for (const item of d.nav) expect(m.nav![item.key]).toBeTruthy();
      }
    }
    for (const item of SHARED_NAV) {
      expect(DOMAINS.some((d) => item.href.startsWith(d.href))).toBe(false);
      expect((vi.nav as Record<string, string>)[item.key]).toBeTruthy();
    }
  });
});
