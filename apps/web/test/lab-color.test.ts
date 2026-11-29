import type { Color } from '@science/data/reaction';
import { describe, expect, it } from 'vitest';

import { clamp01, colorsDiffer, mixColor, rgba, solidColor } from '../src/lib/lab/color';

const c = (hex: string, opacity = 1): Color =>
  ({ hex, opacity, name: { vi: 'x', en: 'x' } }) as Color;

describe('lab color', () => {
  it('clamp01 giữ trong 0..1', () => {
    expect(clamp01(-3)).toBe(0);
    expect(clamp01(0.4)).toBe(0.4);
    expect(clamp01(9)).toBe(1);
  });

  it('mixColor: hai đầu trùng màu nguồn, giữa là trung gian', () => {
    const a = c('#000000');
    const b = c('#ffffff');
    expect(mixColor(a, b, 0)).toBe('rgba(0, 0, 0, 1.000)');
    expect(mixColor(a, b, 1)).toBe('rgba(255, 255, 255, 1.000)');
    expect(mixColor(a, b, 0.5)).toBe('rgba(128, 128, 128, 1.000)'); // ease(0.5) = 0.5
  });

  it('mixColor: t ngoài khoảng bị kẹp', () => {
    expect(mixColor(c('#000000'), c('#ffffff'), -5)).toBe(mixColor(c('#000000'), c('#ffffff'), 0));
    expect(mixColor(c('#000000'), c('#ffffff'), 5)).toBe(mixColor(c('#000000'), c('#ffffff'), 1));
  });

  it('mixColor: không màu vẫn thấy được (độ mờ tối thiểu)', () => {
    const out = mixColor(undefined, undefined, 0.5);
    const alpha = Number(/, ([\d.]+)\)$/.exec(out)![1]);
    expect(alpha).toBeGreaterThanOrEqual(0.3);
    expect(out).toMatch(/^rgba\(207, 232, 245,/); // màu nước mặc định
  });

  it('solidColor: không ghi màu thì xám trung tính, độ mờ ≥ 0.5', () => {
    expect(solidColor(undefined)).toBe('#a8adb3');
    expect(solidColor(undefined, 'transparent')).toBe('transparent');
    expect(solidColor(c('#ff0000', 0.1))).toBe('rgba(255, 0, 0, 0.5)');
  });

  it('rgba nhân độ mờ và kẹp ≤ 1', () => {
    expect(rgba(c('#0000ff', 0.5), 1)).toBe('rgba(0, 0, 255, 0.500)');
    expect(rgba(c('#0000ff', 0.8), 5)).toBe('rgba(0, 0, 255, 1.000)');
  });

  it('colorsDiffer: đổi màu rõ thì true, gần giống thì false', () => {
    expect(colorsDiffer(c('#0000ff'), c('#ff0000'))).toBe(true);
    expect(colorsDiffer(c('#0000ff'), c('#0505ff'))).toBe(false);
    expect(colorsDiffer(undefined, undefined)).toBe(false);
    expect(colorsDiffer(undefined, c('#00ff00', 0.9))).toBe(true); // từ không màu sang có màu
    expect(colorsDiffer(c('#ffffff', 0.3), c('#ffffff', 0.9))).toBe(true); // đục hơn rõ rệt
  });
});
