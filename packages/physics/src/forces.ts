/**
 * Bốn lực cơ bản. Độ mạnh tương đối là bậc độ lớn quy ước ở thang khoảng cách cỡ proton (~1 fm),
 * lấy lực mạnh làm 1; con số chính xác phụ thuộc thang năng lượng nên chỉ dùng để so sánh bậc.
 */
import type { Localized } from './particles';

export type ForceId = 'strong' | 'electromagnetic' | 'weak' | 'gravity';

export interface ForceInfo {
  id: ForceId;
  name: Localized;
  /** Slug hạt truyền lực trong PARTICLES; null với hấp dẫn (graviton chỉ là giả thuyết) */
  carriers: string[];
  /** log10 của độ mạnh tương đối so với lực mạnh */
  log10Strength: number;
  /** Tầm tác dụng (m); Infinity = vô hạn */
  rangeM: number;
  /** Lực này làm gì trong đời sống, theo ngôn ngữ thường ngày */
  role: Localized;
}

export const FORCES: readonly ForceInfo[] = [
  {
    id: 'strong',
    name: { vi: 'Tương tác mạnh', en: 'Strong interaction' },
    carriers: ['gluon'],
    log10Strength: 0,
    rangeM: 1e-15,
    role: {
      vi: 'Giữ quark trong proton và neutron, và (gián tiếp) giữ proton với neutron trong hạt nhân.',
      en: 'Holds quarks inside protons and neutrons and, indirectly, binds protons and neutrons into nuclei.',
    },
  },
  {
    id: 'electromagnetic',
    name: { vi: 'Tương tác điện từ', en: 'Electromagnetism' },
    carriers: ['photon'],
    log10Strength: -2,
    rangeM: Infinity,
    role: {
      vi: 'Giữ electron quanh hạt nhân, tạo liên kết hoá học, ánh sáng, điện và từ.',
      en: 'Keeps electrons around nuclei and is behind chemical bonds, light, electricity and magnetism.',
    },
  },
  {
    id: 'weak',
    name: { vi: 'Tương tác yếu', en: 'Weak interaction' },
    carriers: ['w-boson', 'z-boson'],
    log10Strength: -6,
    rangeM: 1e-18,
    role: {
      vi: 'Biến loại quark này thành loại khác: gây phóng xạ beta và giúp Mặt Trời đốt cháy hiđro.',
      en: 'Changes one kind of quark into another: causes beta radioactivity and lets the Sun burn hydrogen.',
    },
  },
  {
    id: 'gravity',
    name: { vi: 'Hấp dẫn', en: 'Gravity' },
    carriers: [],
    log10Strength: -38,
    rangeM: Infinity,
    role: {
      vi: 'Yếu nhất nhưng luôn hút và cộng dồn, nên thống trị ở thang hành tinh và thiên hà. Chưa nằm trong Mô hình Chuẩn.',
      en: 'The weakest, but always attractive and cumulative, so it rules planets and galaxies. Not part of the Standard Model.',
    },
  },
];
