/**
 * Đơn vị năng lượng/khối lượng trong vật lý hạt: khối lượng ghi theo eV/c² (thường viết gọn là eV).
 * Mọi giá trị lưu ở đơn vị eV; hàm dưới đây chọn bậc phù hợp để hiển thị.
 */
export const ELECTRON_MASS_EV = 510_998.95;

/** 1 eV/c² tính ra kg (CODATA 2018: 1 eV = 1,602176634e-19 J chính xác, c = 299792458 m/s chính xác) */
export const EV_TO_KG = 1.602176634e-19 / 299_792_458 ** 2;

/** ħ tính bằng eV·s (CODATA 2018), dùng đổi độ rộng phân rã Γ ↔ thời gian sống τ = ħ/Γ */
export const HBAR_EV_S = 6.582119569e-16;

export type EnergyUnit = 'eV' | 'keV' | 'MeV' | 'GeV' | 'TeV';

const STEPS: Array<[EnergyUnit, number]> = [
  ['TeV', 1e12],
  ['GeV', 1e9],
  ['MeV', 1e6],
  ['keV', 1e3],
  ['eV', 1],
];

/**
 * Chọn đơn vị sao cho phần số nằm trong [1, 1000): 172 570 000 000 eV → { value: 172.57, unit: 'GeV' }.
 * Dưới 1 eV (giới hạn khối lượng neutrino) vẫn giữ eV: "< 0,45 eV" dễ đọc hơn "< 450 meV".
 */
export function scaleEnergy(ev: number): { value: number; unit: EnergyUnit } {
  if (ev === 0) return { value: 0, unit: 'eV' };
  for (const [unit, f] of STEPS) if (Math.abs(ev) >= f) return { value: ev / f, unit };
  return { value: ev, unit: 'eV' };
}

/** Độ rộng phân rã (eV) → thời gian sống trung bình (giây) */
export const lifetimeFromWidth = (widthEv: number) => HBAR_EV_S / widthEv;
