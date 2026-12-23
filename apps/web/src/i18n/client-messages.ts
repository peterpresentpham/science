import { getMessages } from 'next-intl/server';

import { merge, type Messages } from './merge-messages';

/** Không gửi xuống client ở layout gốc: trang tự cấp (learn, lab…) hoặc layout của mảng cấp (physics…) */
const PAGE_OWNED = ['meta', 'learn', 'offline', 'timeline', 'lab'] as const;
const DOMAIN_OWNED = ['physics', 'biology', 'plants', 'astronomy'] as const;

/** Vài chuỗi của các mảng mà ⌘K (trong header, có trên mọi trang) cần */
const PALETTE_KEYS = [
  'physics.hub.title',
  'physics.sm.title',
  'physics.quantum.title',
  'physics.builder.title',
  'physics.higgsHunt.title',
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
  'plants.photo.title',
  'plants.care.title',
  'plants.jar.title',
  'astronomy.hub.title',
  'astronomy.solar.title',
  'astronomy.galaxy.title',
  'astronomy.eclipse.title',
  'astronomy.zodiac.title',
  'astronomy.history.title',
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

/**
 * Chuỗi dùng chung cho layout gốc. Chuỗi riêng của mảng do layout của mảng thêm vào bằng
 * `messagesAt()` và <MoreMessages>.
 */
export async function clientMessages(): Promise<Messages> {
  const all = (await getMessages()) as Messages;
  const skip = new Set<string>([...PAGE_OWNED, ...DOMAIN_OWNED]);
  const shared = Object.fromEntries(Object.entries(all).filter(([k]) => !skip.has(k)));
  return merge(shared, pick(all, PALETTE_KEYS));
}

/** Chỉ lấy các nhánh chuỗi dịch được nêu, ví dụ `messagesAt('plants', 'biology.myths')`. */
export async function messagesAt(...paths: string[]): Promise<Messages> {
  return pick((await getMessages()) as Messages, paths);
}
