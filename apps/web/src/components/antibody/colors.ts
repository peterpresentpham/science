import type { DomainId, DomainRange, PartId } from '@/lib/bio';

/** Cách tô kháng thể: theo chuỗi, theo vùng biến đổi/hằng định, theo phần (Fab, bản lề, Fc) */
export type ColorMode = 'chain' | 'region' | 'part';
export const COLOR_MODES: readonly ColorMode[] = ['chain', 'region', 'part'];

/**
 * Màu hex (3Dmol không đọc được biến CSS oklch). Độ sáng vừa phải để đọc được trên cả nền sáng và
 * tối; mỗi màu luôn đi kèm chú thích chữ.
 */
export const KEY_COLORS = {
  heavy: '#3b82f6',
  light: '#f59e0b',
  variable: '#e0457b',
  constant: '#8fa3bf',
  fab: '#3b82f6',
  hinge: '#eab308',
  fc: '#e4572e',
} as const;
export type KeyId = keyof typeof KEY_COLORS;

export const MODE_KEYS: Record<ColorMode, readonly KeyId[]> = {
  chain: ['heavy', 'light'],
  region: ['variable', 'constant'],
  part: ['fab', 'hinge', 'fc'],
};

export function domainKey(d: DomainRange, mode: ColorMode): KeyId {
  if (mode === 'chain') return d.chain;
  if (mode === 'region') return d.variable ? 'variable' : 'constant';
  return d.part as PartId;
}

export type { DomainId };
