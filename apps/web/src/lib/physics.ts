import { type Mass, type Particle, PARTICLES, scaleEnergy } from '@science/physics';

import { formatNumber } from './format';

export { PARTICLE_BY_SLUG, PARTICLES } from '@science/physics';

export const particleHref = (slug: string) => `/physics/particle/${slug}`;

/** Màu nhóm hạt (biến CSS trong globals.css) */
export const kindColor = (kind: Particle['kind']) => `var(--sm-${kind})`;

const SUP: Record<string, string> = {
  '-': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

/** Chữ số mũ: "-15" → "⁻¹⁵" */
export const superscript = (s: string | number) =>
  String(s)
    .split('')
    .map((c) => SUP[c] ?? c)
    .join('');

/** 10 mũ n: 10⁻¹⁵ (n = 0 → "1") */
export const pow10 = (n: number) => (n === 0 ? '1' : `10${superscript(n)}`);

/** 2,197 × 10⁻⁶ */
export function formatSci(x: number, locale: string, digits = 3): string {
  if (x === 0) return '0';
  const exp = Math.floor(Math.log10(Math.abs(x)));
  if (exp >= -2 && exp <= 3) return formatNumber(x, locale, digits);
  const mant = x / 10 ** exp;
  return `${formatNumber(mant, locale, digits)} × ${pow10(exp)}`;
}

/** "172,57 GeV", "< 0,45 eV", "0" */
export function formatMass(m: Mass, locale: string): string {
  if (m.ev === 0) return '0';
  const { value, unit } = scaleEnergy(m.ev);
  const digits = value >= 100 ? 2 : value >= 10 ? 3 : 4;
  return `${m.upperLimit ? '< ' : ''}${formatNumber(value, locale, digits)} ${unit}`;
}

/** Sai số khối lượng theo cùng đơn vị với giá trị: "± 0,29" */
export function formatUncertainty(m: Mass, locale: string): string | null {
  if (!m.uncertainty || m.upperLimit) return null;
  const { unit } = scaleEnergy(m.ev);
  const f = { eV: 1, keV: 1e3, MeV: 1e6, GeV: 1e9, TeV: 1e12 }[unit];
  return `± ${formatNumber(m.uncertainty / f, locale, 4)}`;
}

/** Hạt có khối lượng dương nhỏ nhất và lớn nhất (cho thang log) */
export const MASS_RANGE = (() => {
  const ms = PARTICLES.map((p) => p.mass.ev).filter((m) => m > 0);
  return { min: Math.min(...ms), max: Math.max(...ms) };
})();
