/**
 * 17 hạt cơ bản của Mô hình Chuẩn.
 *
 * Nguồn số liệu: Particle Data Group, Review of Particle Physics 2024
 * (S. Navas et al., Phys. Rev. D 110, 030001 (2024), CC BY 4.0). Khối lượng lưu theo eV/c².
 * - Khối lượng quark nhẹ (u, d, s) là khối lượng "chạy" MS-bar ở thang 2 GeV; c, b cũng theo MS-bar;
 *   t là khối lượng đo trực tiếp. Quark không tồn tại tự do nên không cân được như electron.
 * - Neutrino: chỉ có giới hạn trên (KATRIN 2025: m < 0,45 eV, độ tin cậy 90%).
 * - Thời gian sống của t, W, Z, H suy từ độ rộng phân rã: τ = ħ/Γ.
 */
import { lifetimeFromWidth } from './units';

export type Localized = { vi: string; en: string };

/** Phân số hữu tỉ nhỏ, dùng cho điện tích (theo e) và spin (theo ħ) */
export interface Fraction {
  n: number;
  d: number;
}

export type ParticleKind = 'quark' | 'lepton' | 'gauge' | 'scalar';
export type Force = 'strong' | 'electromagnetic' | 'weak';

export interface Mass {
  /** eV/c² */
  ev: number;
  /** Sai số đối xứng (eV), nếu có */
  uncertainty?: number;
  /** true: chỉ là giới hạn trên (neutrino) */
  upperLimit?: boolean;
}

export type Stability =
  | { kind: 'stable' }
  /** Quark và gluon không tồn tại tự do (giam hãm màu) */
  | { kind: 'confined' }
  | { kind: 'decays'; seconds: number };

export interface Particle {
  slug: string;
  symbol: string;
  /** Ký hiệu phản hạt; null nếu hạt là phản hạt của chính nó */
  antiSymbol: string | null;
  name: Localized;
  kind: ParticleKind;
  /** Thế hệ (1–3) với quark và lepton */
  generation: 1 | 2 | 3 | null;
  /** Điện tích theo đơn vị e */
  charge: Fraction;
  /** Spin theo đơn vị ħ */
  spin: Fraction;
  /** Có tích màu (tham gia tương tác mạnh trực tiếp) */
  colorCharge: boolean;
  mass: Mass;
  /** Lực mà hạt chịu tác dụng (không kể hấp dẫn) */
  feels: Force[];
  /** Với boson: lực mà hạt truyền */
  carries?: Force;
  stability: Stability;
  discovered: { year: number; where: Localized };
  summary: Localized;
  /** Ô trên bảng Mô hình Chuẩn: hàng 1–4, cột 1–5 */
  grid: { row: number; col: number };
}

const f = (n: number, d = 1): Fraction => ({ n, d });
const MeV = 1e6;
const GeV = 1e9;

export const PARTICLES: readonly Particle[] = [
  // --- Quark loại "lên" (điện tích +2/3) ---
  {
    slug: 'up',
    symbol: 'u',
    antiSymbol: 'ū',
    name: { vi: 'Quark lên', en: 'Up quark' },
    kind: 'quark',
    generation: 1,
    charge: f(2, 3),
    spin: f(1, 2),
    colorCharge: true,
    mass: { ev: 2.16 * MeV, uncertainty: 0.07 * MeV },
    feels: ['strong', 'electromagnetic', 'weak'],
    stability: { kind: 'confined' },
    discovered: {
      year: 1968,
      where: {
        vi: 'Tán xạ electron sâu vào proton tại SLAC (Mỹ)',
        en: 'Deep inelastic electron scattering at SLAC (USA)',
      },
    },
    summary: {
      vi: 'Quark nhẹ nhất. Hai quark lên và một quark xuống tạo thành proton, nên mọi hạt nhân nguyên tử đều chứa rất nhiều quark lên.',
      en: 'The lightest quark. Two up quarks and one down quark make a proton, so every atomic nucleus is full of up quarks.',
    },
    grid: { row: 1, col: 1 },
  },
  {
    slug: 'charm',
    symbol: 'c',
    antiSymbol: 'c̄',
    name: { vi: 'Quark duyên', en: 'Charm quark' },
    kind: 'quark',
    generation: 2,
    charge: f(2, 3),
    spin: f(1, 2),
    colorCharge: true,
    mass: { ev: 1.273 * GeV, uncertainty: 0.0046 * GeV },
    feels: ['strong', 'electromagnetic', 'weak'],
    stability: { kind: 'confined' },
    discovered: {
      year: 1974,
      where: {
        vi: 'Hạt J/ψ (cặp c c̄), tìm thấy cùng lúc ở SLAC và Brookhaven',
        en: 'The J/ψ meson (a c c̄ pair), found at SLAC and Brookhaven at the same time',
      },
    },
    summary: {
      vi: 'Được dự đoán trước khi tìm thấy, để giải thích vì sao một số phân rã của hạt lạ hiếm đến vậy. Phát hiện năm 1974 được gọi là "Cách mạng Tháng Mười Một" của vật lý hạt.',
      en: 'Predicted before it was found, to explain why certain strange-particle decays are so rare. Its 1974 discovery is called the "November Revolution" of particle physics.',
    },
    grid: { row: 1, col: 2 },
  },
  {
    slug: 'top',
    symbol: 't',
    antiSymbol: 't̄',
    name: { vi: 'Quark đỉnh', en: 'Top quark' },
    kind: 'quark',
    generation: 3,
    charge: f(2, 3),
    spin: f(1, 2),
    colorCharge: true,
    mass: { ev: 172.57 * GeV, uncertainty: 0.29 * GeV },
    feels: ['strong', 'electromagnetic', 'weak'],
    stability: { kind: 'decays', seconds: lifetimeFromWidth(1.42 * GeV) },
    discovered: {
      year: 1995,
      where: {
        vi: 'Máy gia tốc Tevatron, Fermilab (Mỹ)',
        en: 'Tevatron collider, Fermilab (USA)',
      },
    },
    summary: {
      vi: 'Hạt cơ bản nặng nhất từng biết, nặng xấp xỉ một nguyên tử vàng. Nó phân rã nhanh đến mức không kịp kết hợp với quark khác thành hadron.',
      en: 'The heaviest elementary particle known, about as heavy as a gold atom. It decays so fast that it never has time to bind into a hadron.',
    },
    grid: { row: 1, col: 3 },
  },
  // --- Quark loại "xuống" (điện tích −1/3) ---
  {
    slug: 'down',
    symbol: 'd',
    antiSymbol: 'd̄',
    name: { vi: 'Quark xuống', en: 'Down quark' },
    kind: 'quark',
    generation: 1,
    charge: f(-1, 3),
    spin: f(1, 2),
    colorCharge: true,
    mass: { ev: 4.7 * MeV, uncertainty: 0.07 * MeV },
    feels: ['strong', 'electromagnetic', 'weak'],
    stability: { kind: 'confined' },
    discovered: {
      year: 1968,
      where: {
        vi: 'Tán xạ electron sâu vào proton tại SLAC (Mỹ)',
        en: 'Deep inelastic electron scattering at SLAC (USA)',
      },
    },
    summary: {
      vi: 'Neutron gồm một quark lên và hai quark xuống. Trong phân rã beta, một quark xuống biến thành quark lên, biến neutron thành proton.',
      en: 'A neutron is one up and two down quarks. In beta decay a down quark turns into an up quark, turning a neutron into a proton.',
    },
    grid: { row: 2, col: 1 },
  },
  {
    slug: 'strange',
    symbol: 's',
    antiSymbol: 's̄',
    name: { vi: 'Quark lạ', en: 'Strange quark' },
    kind: 'quark',
    generation: 2,
    charge: f(-1, 3),
    spin: f(1, 2),
    colorCharge: true,
    mass: { ev: 93.5 * MeV, uncertainty: 0.8 * MeV },
    feels: ['strong', 'electromagnetic', 'weak'],
    stability: { kind: 'confined' },
    discovered: {
      year: 1968,
      where: {
        vi: 'Đề xuất năm 1964 (Gell-Mann, Zweig) để giải thích các "hạt lạ" thấy từ 1947; xác nhận cùng thí nghiệm SLAC',
        en: 'Proposed in 1964 (Gell-Mann, Zweig) to explain the "strange particles" seen since 1947; confirmed by the SLAC experiments',
      },
    },
    summary: {
      vi: 'Tên gọi đến từ các "hạt lạ" (như kaon) sinh ra rất nhanh nhưng sống lâu bất thường, vì chúng chỉ phân rã được qua tương tác yếu.',
      en: 'Named after the "strange particles" (such as kaons) that are produced quickly but live unusually long, because they can only decay through the weak force.',
    },
    grid: { row: 2, col: 2 },
  },
  {
    slug: 'bottom',
    symbol: 'b',
    antiSymbol: 'b̄',
    name: { vi: 'Quark đáy', en: 'Bottom quark' },
    kind: 'quark',
    generation: 3,
    charge: f(-1, 3),
    spin: f(1, 2),
    colorCharge: true,
    mass: { ev: 4.183 * GeV, uncertainty: 0.007 * GeV },
    feels: ['strong', 'electromagnetic', 'weak'],
    stability: { kind: 'confined' },
    discovered: {
      year: 1977,
      where: {
        vi: 'Hạt Upsilon (cặp b b̄), Fermilab (Mỹ)',
        en: 'The Upsilon meson (a b b̄ pair), Fermilab (USA)',
      },
    },
    summary: {
      vi: 'Phát hiện của quark đáy cho thấy có thế hệ thứ ba, và báo trước sự tồn tại của quark đỉnh, mãi 18 năm sau mới tìm thấy.',
      en: 'Its discovery revealed a third generation and foretold the top quark, which took another 18 years to find.',
    },
    grid: { row: 2, col: 3 },
  },
  // --- Lepton mang điện ---
  {
    slug: 'electron',
    symbol: 'e⁻',
    antiSymbol: 'e⁺',
    name: { vi: 'Electron', en: 'Electron' },
    kind: 'lepton',
    generation: 1,
    charge: f(-1),
    spin: f(1, 2),
    colorCharge: false,
    mass: { ev: 0.51099895 * MeV },
    feels: ['electromagnetic', 'weak'],
    stability: { kind: 'stable' },
    discovered: {
      year: 1897,
      where: {
        vi: 'J. J. Thomson, thí nghiệm tia âm cực (Anh)',
        en: 'J. J. Thomson, cathode-ray experiments (UK)',
      },
    },
    summary: {
      vi: 'Hạt cơ bản đầu tiên được phát hiện. Electron quyết định gần như toàn bộ hoá học: liên kết, phản ứng, màu sắc và dòng điện đều là chuyện của electron.',
      en: 'The first elementary particle discovered. Electrons decide almost all of chemistry: bonds, reactions, colour and electric current are all about electrons.',
    },
    grid: { row: 3, col: 1 },
  },
  {
    slug: 'muon',
    symbol: 'μ⁻',
    antiSymbol: 'μ⁺',
    name: { vi: 'Muon', en: 'Muon' },
    kind: 'lepton',
    generation: 2,
    charge: f(-1),
    spin: f(1, 2),
    colorCharge: false,
    mass: { ev: 105.6583755 * MeV },
    feels: ['electromagnetic', 'weak'],
    stability: { kind: 'decays', seconds: 2.1969811e-6 },
    discovered: {
      year: 1936,
      where: {
        vi: 'C. Anderson và S. Neddermeyer, trong tia vũ trụ (Mỹ)',
        en: 'C. Anderson and S. Neddermeyer, in cosmic rays (USA)',
      },
    },
    summary: {
      vi: 'Một "electron nặng" gấp khoảng 207 lần. Muon từ tia vũ trụ xuyên qua người ta mỗi giây; chúng tới được mặt đất là nhờ thời gian giãn nở của thuyết tương đối.',
      en: 'A "heavy electron", about 207 times heavier. Cosmic-ray muons pass through you every second; they reach the ground only thanks to relativistic time dilation.',
    },
    grid: { row: 3, col: 2 },
  },
  {
    slug: 'tau',
    symbol: 'τ⁻',
    antiSymbol: 'τ⁺',
    name: { vi: 'Tau', en: 'Tau' },
    kind: 'lepton',
    generation: 3,
    charge: f(-1),
    spin: f(1, 2),
    colorCharge: false,
    mass: { ev: 1776.93 * MeV, uncertainty: 0.09 * MeV },
    feels: ['electromagnetic', 'weak'],
    stability: { kind: 'decays', seconds: 2.903e-13 },
    discovered: {
      year: 1975,
      where: {
        vi: 'M. Perl và cộng sự, SLAC (Mỹ)',
        en: 'M. Perl and collaborators, SLAC (USA)',
      },
    },
    summary: {
      vi: 'Lepton mang điện nặng nhất, nặng hơn cả proton. Đây là lepton duy nhất đủ nặng để phân rã ra hadron.',
      en: 'The heaviest charged lepton, heavier than a proton. It is the only lepton heavy enough to decay into hadrons.',
    },
    grid: { row: 3, col: 3 },
  },
  // --- Neutrino ---
  {
    slug: 'electron-neutrino',
    symbol: 'νₑ',
    antiSymbol: 'ν̄ₑ',
    name: { vi: 'Neutrino electron', en: 'Electron neutrino' },
    kind: 'lepton',
    generation: 1,
    charge: f(0),
    spin: f(1, 2),
    colorCharge: false,
    mass: { ev: 0.45, upperLimit: true },
    feels: ['weak'],
    stability: { kind: 'stable' },
    discovered: {
      year: 1956,
      where: {
        vi: 'C. Cowan và F. Reines, cạnh lò phản ứng hạt nhân Savannah River (Mỹ)',
        en: 'C. Cowan and F. Reines, beside the Savannah River nuclear reactor (USA)',
      },
    },
    summary: {
      vi: 'Pauli đề xuất năm 1930 để bảo toàn năng lượng trong phân rã beta. Mỗi giây có khoảng 60 tỉ neutrino từ Mặt Trời đi qua mỗi centimet vuông cơ thể bạn mà gần như không va chạm gì.',
      en: 'Proposed by Pauli in 1930 to save energy conservation in beta decay. About 60 billion solar neutrinos pass through every square centimetre of you each second, almost never interacting.',
    },
    grid: { row: 4, col: 1 },
  },
  {
    slug: 'muon-neutrino',
    symbol: 'ν_μ',
    antiSymbol: 'ν̄_μ',
    name: { vi: 'Neutrino muon', en: 'Muon neutrino' },
    kind: 'lepton',
    generation: 2,
    charge: f(0),
    spin: f(1, 2),
    colorCharge: false,
    mass: { ev: 0.45, upperLimit: true },
    feels: ['weak'],
    stability: { kind: 'stable' },
    discovered: {
      year: 1962,
      where: {
        vi: 'L. Lederman, M. Schwartz, J. Steinberger, Brookhaven (Mỹ)',
        en: 'L. Lederman, M. Schwartz, J. Steinberger, Brookhaven (USA)',
      },
    },
    summary: {
      vi: 'Thí nghiệm năm 1962 cho thấy neutrino đi cùng muon khác neutrino đi cùng electron. Neutrino còn "dao động": đổi loại khi bay, bằng chứng rằng chúng có khối lượng.',
      en: 'The 1962 experiment showed that the neutrino paired with the muon differs from the electron one. Neutrinos also "oscillate", changing type in flight, which proves they have mass.',
    },
    grid: { row: 4, col: 2 },
  },
  {
    slug: 'tau-neutrino',
    symbol: 'ν_τ',
    antiSymbol: 'ν̄_τ',
    name: { vi: 'Neutrino tau', en: 'Tau neutrino' },
    kind: 'lepton',
    generation: 3,
    charge: f(0),
    spin: f(1, 2),
    colorCharge: false,
    mass: { ev: 0.45, upperLimit: true },
    feels: ['weak'],
    stability: { kind: 'stable' },
    discovered: {
      year: 2000,
      where: {
        vi: 'Thí nghiệm DONUT, Fermilab (Mỹ)',
        en: 'DONUT experiment, Fermilab (USA)',
      },
    },
    summary: {
      vi: 'Hạt vật chất cuối cùng của Mô hình Chuẩn được quan sát trực tiếp: chỉ vài vết trong hàng triệu tấm phim nhũ tương.',
      en: 'The last matter particle of the Standard Model to be seen directly: just a handful of tracks in emulsion films.',
    },
    grid: { row: 4, col: 3 },
  },
  // --- Boson chuẩn (truyền lực) ---
  {
    slug: 'gluon',
    symbol: 'g',
    antiSymbol: null,
    name: { vi: 'Gluon', en: 'Gluon' },
    kind: 'gauge',
    generation: null,
    charge: f(0),
    spin: f(1),
    colorCharge: true,
    mass: { ev: 0 },
    feels: ['strong'],
    carries: 'strong',
    stability: { kind: 'confined' },
    discovered: {
      year: 1979,
      where: {
        vi: 'Sự kiện "ba tia" tại máy gia tốc PETRA, DESY (Đức)',
        en: '"Three-jet" events at the PETRA collider, DESY (Germany)',
      },
    },
    summary: {
      vi: 'Truyền lực mạnh, giữ các quark lại với nhau. Khác photon, gluon cũng mang "màu" nên hút lẫn nhau; vì vậy kéo quark ra xa càng tốn năng lượng và quark không bao giờ đứng riêng.',
      en: 'Carries the strong force that binds quarks. Unlike photons, gluons carry "colour" themselves and attract each other, so pulling quarks apart costs ever more energy and a quark is never seen alone.',
    },
    grid: { row: 1, col: 4 },
  },
  {
    slug: 'photon',
    symbol: 'γ',
    antiSymbol: null,
    name: { vi: 'Photon', en: 'Photon' },
    kind: 'gauge',
    generation: null,
    charge: f(0),
    spin: f(1),
    colorCharge: false,
    mass: { ev: 0 },
    feels: [],
    carries: 'electromagnetic',
    stability: { kind: 'stable' },
    discovered: {
      year: 1923,
      where: {
        vi: 'Einstein đề xuất lượng tử ánh sáng (1905); A. Compton xác nhận bằng tán xạ tia X (1923)',
        en: 'Einstein proposed light quanta (1905); A. Compton confirmed them with X-ray scattering (1923)',
      },
    },
    summary: {
      vi: 'Hạt ánh sáng, truyền lực điện từ. Khi electron trong nguyên tử nhảy giữa các mức năng lượng, nó phát hoặc hấp thụ đúng một photon; đó là nguồn gốc của phổ vạch và màu ngọn lửa.',
      en: 'The particle of light and carrier of electromagnetism. When an electron jumps between energy levels it emits or absorbs exactly one photon, which is where spectral lines and flame colours come from.',
    },
    grid: { row: 2, col: 4 },
  },
  {
    slug: 'z-boson',
    symbol: 'Z⁰',
    antiSymbol: null,
    name: { vi: 'Boson Z', en: 'Z boson' },
    kind: 'gauge',
    generation: null,
    charge: f(0),
    spin: f(1),
    colorCharge: false,
    mass: { ev: 91.188 * GeV, uncertainty: 0.002 * GeV },
    feels: ['weak'],
    carries: 'weak',
    stability: { kind: 'decays', seconds: lifetimeFromWidth(2.4955 * GeV) },
    discovered: {
      year: 1983,
      where: {
        vi: 'Thí nghiệm UA1 và UA2, CERN',
        en: 'UA1 and UA2 experiments, CERN',
      },
    },
    summary: {
      vi: 'Truyền tương tác yếu mà không đổi điện tích (dòng trung hoà). Đo độ rộng phân rã của Z cho biết chỉ có đúng ba loại neutrino nhẹ.',
      en: 'Carries the weak force without changing electric charge (neutral current). Measuring how fast Z decays showed there are exactly three light neutrino types.',
    },
    grid: { row: 3, col: 4 },
  },
  {
    slug: 'w-boson',
    symbol: 'W±',
    antiSymbol: null,
    name: { vi: 'Boson W', en: 'W boson' },
    kind: 'gauge',
    generation: null,
    charge: f(1),
    spin: f(1),
    colorCharge: false,
    mass: { ev: 80.3692 * GeV, uncertainty: 0.0133 * GeV },
    feels: ['electromagnetic', 'weak'],
    carries: 'weak',
    stability: { kind: 'decays', seconds: lifetimeFromWidth(2.085 * GeV) },
    discovered: {
      year: 1983,
      where: {
        vi: 'Thí nghiệm UA1 và UA2, CERN',
        en: 'UA1 and UA2 experiments, CERN',
      },
    },
    summary: {
      vi: 'Truyền tương tác yếu có đổi điện tích, gây ra phân rã beta. W⁺ và W⁻ là phản hạt của nhau. Vì W rất nặng nên lực yếu chỉ tác dụng ở khoảng cách cực ngắn.',
      en: 'Carries the charge-changing weak force behind beta decay. W⁺ and W⁻ are each other’s antiparticles. Because W is so heavy, the weak force only acts over tiny distances.',
    },
    grid: { row: 4, col: 4 },
  },
  // --- Boson vô hướng ---
  {
    slug: 'higgs',
    symbol: 'H⁰',
    antiSymbol: null,
    name: { vi: 'Boson Higgs', en: 'Higgs boson' },
    kind: 'scalar',
    generation: null,
    charge: f(0),
    spin: f(0),
    colorCharge: false,
    mass: { ev: 125.2 * GeV, uncertainty: 0.11 * GeV },
    feels: ['weak'],
    stability: { kind: 'decays', seconds: lifetimeFromWidth(3.7e-3 * GeV) },
    discovered: {
      year: 2012,
      where: {
        vi: 'Thí nghiệm ATLAS và CMS, máy gia tốc LHC, CERN',
        en: 'ATLAS and CMS experiments, Large Hadron Collider, CERN',
      },
    },
    summary: {
      vi: 'Dao động của trường Higgs, trường lấp đầy không gian và cho W, Z, quark và lepton khối lượng. Nhưng phần lớn khối lượng của proton (và của bạn) lại đến từ năng lượng của gluon, không phải từ Higgs.',
      en: 'A ripple in the Higgs field, which fills space and gives W, Z, quarks and leptons their mass. Yet most of a proton’s mass (and yours) comes from gluon energy, not from the Higgs.',
    },
    grid: { row: 1, col: 5 },
  },
];

export const PARTICLE_BY_SLUG: ReadonlyMap<string, Particle> = new Map(
  PARTICLES.map((p) => [p.slug, p])
);

/** Chuỗi phân số: 2/3, −1/3, 1, 0, 1/2 (dấu trừ Unicode) */
export function fractionText(x: Fraction, signed = false): string {
  const sign = x.n < 0 ? '−' : signed && x.n > 0 ? '+' : '';
  const n = Math.abs(x.n);
  return x.d === 1 || n === 0 ? `${sign}${n}` : `${sign}${n}/${x.d}`;
}

/** Fermion (spin bán nguyên) hay boson (spin nguyên) */
export const isFermion = (p: Particle) => p.spin.d === 2;
