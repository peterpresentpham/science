import type { AbstractIntlMessages } from 'next-intl';

export type Messages = Record<string, AbstractIntlMessages>;

/** Gộp sâu hai bộ chuỗi dịch (b ghi đè a). Tách riêng để component client dùng được. */
export function merge(a: Messages, b: Messages): Messages {
  const out: Messages = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const prev = out[k];
    out[k] =
      prev && typeof prev === 'object' && typeof v === 'object'
        ? (merge(prev as Messages, v as Messages) as AbstractIntlMessages)
        : v;
  }
  return out;
}
