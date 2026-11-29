/**
 * Một số hadron tiêu biểu (hạt gồm quark), để trang mỗi quark cho thấy "quark này nằm trong hạt nào".
 * Khối lượng: PDG 2024 (eV/c²). Thành phần quark là "quark hoá trị"; bên trong còn biển gluon và
 * cặp quark–phản quark ảo, nên khối lượng hadron lớn hơn nhiều tổng khối lượng quark.
 */
import type { Localized } from './particles';

export interface Hadron {
  slug: string;
  symbol: string;
  name: Localized;
  /** Baryon: 3 quark; meson: quark + phản quark */
  family: 'baryon' | 'meson';
  /** Quark hoá trị: slug của quark, phản quark có tiền tố "anti-" */
  quarks: string[];
  /** Ký hiệu hiển thị, vd. "uud" hoặc "u d̄" */
  content: string;
  /** Điện tích theo e */
  charge: number;
  massEv: number;
}

const MeV = 1e6;

export const HADRONS: readonly Hadron[] = [
  {
    slug: 'proton',
    symbol: 'p',
    name: { vi: 'Proton', en: 'Proton' },
    family: 'baryon',
    quarks: ['up', 'up', 'down'],
    content: 'uud',
    charge: 1,
    massEv: 938.272 * MeV,
  },
  {
    slug: 'neutron',
    symbol: 'n',
    name: { vi: 'Neutron', en: 'Neutron' },
    family: 'baryon',
    quarks: ['up', 'down', 'down'],
    content: 'udd',
    charge: 0,
    massEv: 939.565 * MeV,
  },
  {
    slug: 'pion-plus',
    symbol: 'π⁺',
    name: { vi: 'Pion dương', en: 'Positive pion' },
    family: 'meson',
    quarks: ['up', 'anti-down'],
    content: 'u d̄',
    charge: 1,
    massEv: 139.57 * MeV,
  },
  {
    slug: 'kaon-plus',
    symbol: 'K⁺',
    name: { vi: 'Kaon dương', en: 'Positive kaon' },
    family: 'meson',
    quarks: ['up', 'anti-strange'],
    content: 'u s̄',
    charge: 1,
    massEv: 493.677 * MeV,
  },
  {
    slug: 'lambda',
    symbol: 'Λ⁰',
    name: { vi: 'Lambda', en: 'Lambda' },
    family: 'baryon',
    quarks: ['up', 'down', 'strange'],
    content: 'uds',
    charge: 0,
    massEv: 1115.683 * MeV,
  },
  {
    slug: 'omega-minus',
    symbol: 'Ω⁻',
    name: { vi: 'Omega trừ', en: 'Omega minus' },
    family: 'baryon',
    quarks: ['strange', 'strange', 'strange'],
    content: 'sss',
    charge: -1,
    massEv: 1672.45 * MeV,
  },
  {
    slug: 'j-psi',
    symbol: 'J/ψ',
    name: { vi: 'J/psi', en: 'J/psi' },
    family: 'meson',
    quarks: ['charm', 'anti-charm'],
    content: 'c c̄',
    charge: 0,
    massEv: 3096.9 * MeV,
  },
  {
    slug: 'upsilon',
    symbol: 'ϒ',
    name: { vi: 'Upsilon', en: 'Upsilon' },
    family: 'meson',
    quarks: ['bottom', 'anti-bottom'],
    content: 'b b̄',
    charge: 0,
    massEv: 9460.4 * MeV,
  },
];

/** Các hadron có chứa quark (hoặc phản quark) này */
export const hadronsWith = (quarkSlug: string) =>
  HADRONS.filter((h) => h.quarks.some((q) => q === quarkSlug || q === `anti-${quarkSlug}`));
