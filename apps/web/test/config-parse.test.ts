import { describe, expect, it } from 'vitest';

import { isCorrectConfig, parseConfig } from '../src/lib/learn/config-parse';

const obj = (m: Map<string, number> | null) => (m ? Object.fromEntries(m) : null);

describe('parseConfig', () => {
  it('đọc dạng thường, chỉ số trên Unicode, và không phân biệt thứ tự', () => {
    const want = { '1s': 2, '2s': 2, '2p': 4 };
    expect(obj(parseConfig('1s2 2s2 2p4'))).toEqual(want);
    expect(obj(parseConfig('1s²2s²2p⁴'))).toEqual(want);
    expect(obj(parseConfig('2p4 1s2 2s2'))).toEqual(want);
    expect(obj(parseConfig('1s^2 2s^2 2p^4'))).toEqual(want);
    expect(obj(parseConfig('1S2 2S2 2P4'))).toEqual(want);
  });

  it('khai triển lõi khí hiếm', () => {
    expect(obj(parseConfig('[He] 2s2 2p4'))).toEqual({ '1s': 2, '2s': 2, '2p': 4 });
    expect(obj(parseConfig('[Ar]3d6 4s2'))).toMatchObject({ '3d': 6, '4s': 2, '3p': 6 });
  });

  it('từ chối đầu vào sai', () => {
    expect(parseConfig('')).toBeNull();
    expect(parseConfig('abc')).toBeNull();
    expect(parseConfig('1s2 1s2')).toBeNull(); // trùng phân lớp
    expect(parseConfig('1s2 xyz')).toBeNull(); // phần thừa
    expect(parseConfig('[Xx] 2s2')).toBeNull(); // lõi không có
  });
});

describe('isCorrectConfig', () => {
  it('oxi, đúng và sai', () => {
    expect(isCorrectConfig(8, '1s2 2s2 2p4')).toBe(true);
    expect(isCorrectConfig(8, '[He] 2s2 2p4')).toBe(true);
    expect(isCorrectConfig(8, '1s2 2s2 2p3')).toBe(false);
    expect(isCorrectConfig(8, 'bậy')).toBe(false);
  });

  it('ngoại lệ Cr và Cu', () => {
    expect(isCorrectConfig(24, '[Ar] 3d5 4s1')).toBe(true);
    expect(isCorrectConfig(24, '[Ar] 3d4 4s2')).toBe(false);
    expect(isCorrectConfig(29, '[Ar] 3d10 4s1')).toBe(true);
    expect(isCorrectConfig(29, '[Ar] 3d9 4s2')).toBe(false);
  });

  it('thiếu hoặc thừa phân lớp đều sai', () => {
    expect(isCorrectConfig(8, '1s2 2s2')).toBe(false);
    expect(isCorrectConfig(8, '1s2 2s2 2p4 3s1')).toBe(false);
  });
});
