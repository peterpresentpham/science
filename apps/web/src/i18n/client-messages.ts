import type { AbstractIntlMessages } from 'next-intl';
import { getMessages } from 'next-intl/server';

type Messages = Record<string, AbstractIntlMessages>;

/** Không gửi xuống client ở layout gốc: trang tự cấp (learn, lab…) hoặc layout của mảng cấp (physics…) */
const PAGE_OWNED = ['meta', 'learn', 'offline', 'timeline', 'lab'] as const;
const DOMAIN_OWNED = ['physics', 'biology', 'plants', 'astronomy'] as const;

/** Vài chuỗi của các mảng mà ⌘K (trong header, có trên mọi trang) cần */
const PALETTE_KEYS = [
  'physics.hub.title',
  'physics.sm.title',
  'physics.sm.kind',
  'biology.hub.title',
  'biology.immunity.title',
  'biology.cells.title',
  'biology.memory.title',
  'biology.antibody.title',
  'biology.herd.title',
  'biology.blood.title',
  'biology.disorders.title',
  'biology.myths.title',
  'biology.branch',
  'plants.hub.title',
  'plants.leaf.title',
  'astronomy.hub.title',
  'astronomy.zodiac.title',
  'astronomy.sky.title',
  'astronomy.tests.title',
];

function pick(all: Messages, paths: readonly string[]): Messages {
  const out: Messages = {};
  for (const path of paths) {
    const keys = path.split('.');
    let src: unknown = all;
    for (const k of keys) src = (src as Record<string, unknown> | undefined)?.[k];
    if (src === undefined) throw new Error(`Thiếu chuỗi dịch: ${path}`);
    let dst = out as Record<string, unknown>;
    keys.slice(0, -1).forEach((k) => (dst = (dst[k] ??= {}) as Record<string, unknown>));
    dst[keys.at(-1)!] = src;
  }
  return out;
}

function merge(a: Messages, b: Messages): Messages {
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

/**
 * Chuỗi dịch gửi xuống client. Mặc định chỉ phần dùng chung; truyền tên mảng để thêm chuỗi của mảng
 * đó (layout của mảng gọi). NextIntlClientProvider lồng nhau không gộp, nên layout mảng phải gửi cả
 * phần chung.
 */
export async function clientMessages(
  ...domains: (typeof DOMAIN_OWNED)[number][]
): Promise<Messages> {
  const all = (await getMessages()) as Messages;
  const skip = new Set<string>([...PAGE_OWNED, ...DOMAIN_OWNED]);
  const shared = Object.fromEntries(Object.entries(all).filter(([k]) => !skip.has(k)));
  return merge(merge(shared, pick(all, PALETTE_KEYS)), pick(all, domains));
}
