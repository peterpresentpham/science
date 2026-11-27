import { describe, expect, it } from 'vitest';

import { bestStreak, currentStreak, dayKey } from '../src/lib/learn/stats';

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).getTime();
const days = (...keys: string[]) => Object.fromEntries(keys.map((k) => [k, 1]));

describe('dayKey', () => {
  it('định dạng YYYY-MM-DD theo giờ máy', () => {
    expect(dayKey(at(2026, 1, 5))).toBe('2026-01-05');
    expect(dayKey(at(2026, 12, 31, 23))).toBe('2026-12-31');
    expect(dayKey(at(2026, 1, 1, 0))).toBe('2026-01-01');
  });
});

describe('currentStreak', () => {
  const now = at(2026, 3, 2); // 2/3/2026

  it('không có hoạt động thì 0', () => {
    expect(currentStreak({}, now)).toBe(0);
  });

  it('đếm liên tiếp tới hôm nay, qua ranh giới tháng', () => {
    expect(currentStreak(days('2026-02-28', '2026-03-01', '2026-03-02'), now)).toBe(3);
  });

  it('hôm nay chưa học mà hôm qua có thì chuỗi còn', () => {
    expect(currentStreak(days('2026-02-28', '2026-03-01'), now)).toBe(2);
  });

  it('đứt từ hôm kia thì 0', () => {
    expect(currentStreak(days('2026-02-27', '2026-02-28'), now)).toBe(0);
  });

  it('có ngày trống giữa chừng thì chỉ tính đoạn mới nhất', () => {
    expect(currentStreak(days('2026-02-25', '2026-03-01', '2026-03-02'), now)).toBe(2);
  });

  it('năm nhuận: 29/2/2028', () => {
    expect(currentStreak(days('2028-02-28', '2028-02-29', '2028-03-01'), at(2028, 3, 1))).toBe(3);
  });

  it('ngày có giá trị 0 không được tính', () => {
    expect(currentStreak({ '2026-03-02': 0, '2026-03-01': 1 }, now)).toBe(1);
  });
});

describe('bestStreak', () => {
  it('không có thì 0', () => {
    expect(bestStreak({})).toBe(0);
  });

  it('lấy đoạn liên tiếp dài nhất', () => {
    expect(
      bestStreak(days('2026-01-01', '2026-01-02', '2026-01-05', '2026-01-06', '2026-01-07'))
    ).toBe(3);
  });

  it('một ngày đơn lẻ là 1; không phụ thuộc thứ tự khoá', () => {
    expect(bestStreak(days('2026-05-09'))).toBe(1);
    expect(bestStreak(days('2026-01-03', '2026-01-01', '2026-01-02'))).toBe(3);
  });
});
