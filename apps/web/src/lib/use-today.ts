import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const todayIso = () => new Date().toISOString().slice(0, 10);

/** Ngày dùng khi chưa biết ngày thật (lúc build tĩnh và lần render đầu) */
export const FALLBACK_DAY = '2026-03-20';

/**
 * Ngày hôm nay (UTC, yyyy-mm-dd) trên máy người xem. Trang được build sẵn nên lần render đầu (và HTML
 * tĩnh) dùng `FALLBACK_DAY`, tránh lệch hydrate; sau đó mới đổi sang ngày thật.
 */
export function useToday(): string {
  return useSyncExternalStore(subscribe, todayIso, () => FALLBACK_DAY);
}
