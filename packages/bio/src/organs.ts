/**
 * Cơ quan miễn dịch: nơi tế bào miễn dịch sinh ra (trung ương), nơi chúng gặp mầm bệnh (ngoại vi) và
 * hàng rào đầu tiên. Toạ độ theo khung hình người 200 × 420 (nhìn từ phía trước, x = 100 là giữa).
 */

export const ORGAN_KINDS = ['primary', 'secondary', 'barrier'] as const;
export type OrganKind = (typeof ORGAN_KINDS)[number];

export type Organ = {
  id: string;
  kind: OrganKind;
  /** Các điểm đánh dấu trên hình (cơ quan có nhiều vị trí như hạch bạch huyết, tuỷ xương) */
  at: readonly (readonly [number, number])[];
  /** Tế bào nổi bật ở đây (slug trong IMMUNE_CELLS) */
  cells: readonly string[];
};

export const ORGANS: readonly Organ[] = [
  {
    id: 'marrow',
    kind: 'primary',
    at: [
      [100, 136],
      [84, 286],
      [116, 286],
    ],
    cells: ['b-cell', 'neutrophil', 'monocyte', 'nk-cell'],
  },
  { id: 'thymus', kind: 'primary', at: [[100, 104]], cells: ['helper-t', 'cytotoxic-t'] },
  {
    id: 'nodes',
    kind: 'secondary',
    at: [
      [88, 78],
      [112, 78],
      [70, 112],
      [130, 112],
      [108, 178],
      [84, 246],
      [116, 246],
    ],
    cells: ['dendritic-cell', 'helper-t', 'b-cell', 'plasma-cell'],
  },
  { id: 'spleen', kind: 'secondary', at: [[124, 160]], cells: ['macrophage', 'b-cell'] },
  { id: 'tonsils', kind: 'secondary', at: [[100, 60]], cells: ['b-cell', 'dendritic-cell'] },
  { id: 'gut', kind: 'secondary', at: [[92, 202]], cells: ['plasma-cell', 'b-cell', 'macrophage'] },
  {
    id: 'skin',
    kind: 'barrier',
    at: [[44, 190]],
    cells: ['dendritic-cell', 'mast-cell', 'macrophage'],
  },
];

export const ORGAN_BY_ID: ReadonlyMap<string, Organ> = new Map(ORGANS.map((o) => [o.id, o]));
