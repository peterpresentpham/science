import { CELL_BY_SLUG, type Lineage, type Localized } from './cells';

/**
 * Cây biệt hoá (rút gọn): tế bào gốc tạo máu trong tuỷ xương → hai dòng tiền thân → các tế bào miễn
 * dịch. Nguồn: OpenStax A&P 2e, hình 18.4 (Hematopoiesis); Wikipedia "Haematopoiesis".
 * Rút gọn có chủ ý: tế bào tua có thể sinh ra từ cả hai dòng (ở đây xếp vào dòng tuỷ, như phần lớn
 * giáo trình phổ thông); tế bào nhớ gồm cả B nhớ và T nhớ.
 */

/** Nút không phải tế bào miễn dịch trong `IMMUNE_CELLS` */
export type StemId = 'hsc' | 'myeloid-progenitor' | 'lymphoid-progenitor' | 'red-cells';

export interface StemNode {
  id: StemId;
  name: Localized;
  note: Localized;
  lineage?: Lineage;
  /** Nút bối cảnh (hồng cầu, tiểu cầu): không thuộc hệ miễn dịch */
  context?: boolean;
}

export const STEM_NODES: readonly StemNode[] = [
  {
    id: 'hsc',
    name: { vi: 'Tế bào gốc tạo máu', en: 'Blood stem cell' },
    note: {
      vi: 'Nằm trong tuỷ xương, vừa tự nhân lên vừa sinh ra mọi loại tế bào máu.',
      en: 'Lives in the bone marrow; renews itself and gives rise to every kind of blood cell.',
    },
  },
  {
    id: 'myeloid-progenitor',
    name: { vi: 'Tiền thân dòng tuỷ', en: 'Myeloid progenitor' },
    note: {
      vi: 'Sinh ra các bạch cầu của lớp bẩm sinh, và cả hồng cầu, tiểu cầu.',
      en: 'Gives rise to the innate white cells, and to red cells and platelets too.',
    },
    lineage: 'myeloid',
  },
  {
    id: 'lymphoid-progenitor',
    name: { vi: 'Tiền thân dòng lympho', en: 'Lymphoid progenitor' },
    note: {
      vi: 'Sinh ra tế bào lympho: B, T và NK.',
      en: 'Gives rise to lymphocytes: B, T and NK cells.',
    },
    lineage: 'lymphoid',
  },
  {
    id: 'red-cells',
    name: { vi: 'Hồng cầu, tiểu cầu', en: 'Red cells, platelets' },
    note: {
      vi: 'Cùng gốc với bạch cầu nhưng không thuộc hệ miễn dịch: chở oxy và giúp máu đông.',
      en: 'Same origin as white cells but not part of the immune system: they carry oxygen and help blood clot.',
    },
    lineage: 'myeloid',
    context: true,
  },
];

export type LineageNodeId = StemId | string;

/** Nơi tế bào chín hoặc chuyển dạng, ghi trên cạnh của cây */
export type Site = 'marrow' | 'thymus' | 'tissue' | 'activation';

export interface LineageEdge {
  from: LineageNodeId;
  to: LineageNodeId;
  site: Site;
  /** Cạnh phụ (vẽ nét đứt): tế bào nhớ sinh ra từ cả T */
  secondary?: boolean;
}

export const LINEAGE_EDGES: readonly LineageEdge[] = [
  { from: 'hsc', to: 'myeloid-progenitor', site: 'marrow' },
  { from: 'hsc', to: 'lymphoid-progenitor', site: 'marrow' },
  { from: 'myeloid-progenitor', to: 'red-cells', site: 'marrow' },
  { from: 'myeloid-progenitor', to: 'neutrophil', site: 'marrow' },
  { from: 'myeloid-progenitor', to: 'eosinophil', site: 'marrow' },
  { from: 'myeloid-progenitor', to: 'basophil', site: 'marrow' },
  { from: 'myeloid-progenitor', to: 'mast-cell', site: 'tissue' },
  { from: 'myeloid-progenitor', to: 'monocyte', site: 'marrow' },
  { from: 'myeloid-progenitor', to: 'dendritic-cell', site: 'tissue' },
  { from: 'monocyte', to: 'macrophage', site: 'tissue' },
  { from: 'lymphoid-progenitor', to: 'nk-cell', site: 'marrow' },
  { from: 'lymphoid-progenitor', to: 'helper-t', site: 'thymus' },
  { from: 'lymphoid-progenitor', to: 'cytotoxic-t', site: 'thymus' },
  { from: 'lymphoid-progenitor', to: 'b-cell', site: 'marrow' },
  { from: 'b-cell', to: 'plasma-cell', site: 'activation' },
  { from: 'b-cell', to: 'memory-cell', site: 'activation' },
  { from: 'helper-t', to: 'memory-cell', site: 'activation', secondary: true },
  { from: 'cytotoxic-t', to: 'memory-cell', site: 'activation', secondary: true },
];

const STEM_IDS = new Set<string>(STEM_NODES.map((n) => n.id));
export const isStem = (id: string): id is StemId => STEM_IDS.has(id);

/** Đường đi chính từ tế bào gốc tới `id` (theo cạnh chính), gồm cả hai đầu */
export function lineagePath(id: LineageNodeId): LineageNodeId[] {
  const path: LineageNodeId[] = [id];
  let cur = id;
  for (let guard = 0; guard < 10 && cur !== 'hsc'; guard++) {
    const up = LINEAGE_EDGES.find((e) => e.to === cur && !e.secondary);
    if (!up) break;
    cur = up.from;
    path.unshift(cur);
  }
  return path;
}

/** Mọi nút của cây đều là nút gốc hoặc tế bào có trong IMMUNE_CELLS */
export const lineageNodes = (): LineageNodeId[] => [
  ...new Set(LINEAGE_EDGES.flatMap((e) => [e.from, e.to])),
];

export const nodeExists = (id: LineageNodeId) => isStem(id) || CELL_BY_SLUG.has(id);
