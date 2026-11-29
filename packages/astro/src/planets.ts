import { centuries, deg, norm360, rad } from './time';

/**
 * Vị trí gần đúng của các hành tinh nhìn bằng mắt thường: phần tử quỹ đạo Kepler của JPL (Standish,
 * "Approximate Positions of the Planets", bảng 1, dùng cho 1800–2050, sai số cỡ phút góc). Kết quả là
 * kinh độ, vĩ độ hoàng đạo J2000 nhìn từ Trái Đất.
 */
export const PLANET_IDS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'] as const;
export type PlanetId = (typeof PLANET_IDS)[number];

/** a (AU), e, I, L, ϖ (kinh độ cận điểm), Ω (độ) và tốc độ mỗi thế kỷ */
type Elements = readonly [number, number, number, number, number, number];
const ELEMENTS: Record<PlanetId | 'earth', { el: Elements; rate: Elements }> = {
  mercury: {
    el: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593],
    rate: [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  },
  venus: {
    el: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255],
    rate: [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
  },
  earth: {
    el: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0],
    rate: [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  },
  mars: {
    el: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
    rate: [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  },
  jupiter: {
    el: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909],
    rate: [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  },
  saturn: {
    el: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448],
    rate: [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
  },
};

/** Toạ độ nhật tâm (AU) trong khung hoàng đạo J2000 */
function heliocentric(id: PlanetId | 'earth', T: number): [number, number, number] {
  const { el, rate } = ELEMENTS[id];
  const [a, e, I, L, w, O] = el.map((v, i) => v + rate[i]! * T) as unknown as Elements;
  const M = rad(norm360(L - w));
  // Phương trình Kepler: E − e·sin E = M
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e);
  const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const om = rad(w - O);
  const Or = rad(O);
  const Ir = rad(I);
  const co = Math.cos(om);
  const so = Math.sin(om);
  const cO = Math.cos(Or);
  const sO = Math.sin(Or);
  const cI = Math.cos(Ir);
  const sI = Math.sin(Ir);
  return [
    (co * cO - so * sO * cI) * xp + (-so * cO - co * sO * cI) * yp,
    (co * sO + so * cO * cI) * xp + (-so * sO + co * cO * cI) * yp,
    so * sI * xp + co * sI * yp,
  ];
}

/** Kinh độ, vĩ độ hoàng đạo J2000 (độ) của hành tinh nhìn từ Trái Đất */
export function planetPosition(id: PlanetId, jd: number): { lon: number; lat: number } {
  const T = centuries(jd);
  const [x, y, z] = heliocentric(id, T);
  const [xe, ye, ze] = heliocentric('earth', T);
  const dx = x - xe;
  const dy = y - ye;
  const dz = z - ze;
  return {
    lon: norm360(deg(Math.atan2(dy, dx))),
    lat: deg(Math.atan2(dz, Math.hypot(dx, dy))),
  };
}

/** Vị trí Trái Đất nhìn từ trên cực Bắc hoàng đạo (kinh độ nhật tâm, độ) */
export function earthHeliocentricLongitude(jd: number): number {
  const [x, y] = heliocentric('earth', centuries(jd));
  return norm360(deg(Math.atan2(y, x)));
}

/** Khoảng cách từ Trái Đất tới hành tinh (AU) */
export function planetDistance(id: PlanetId, jd: number): number {
  const T = centuries(jd);
  const [x, y, z] = heliocentric(id, T);
  const [xe, ye, ze] = heliocentric('earth', T);
  return Math.hypot(x - xe, y - ye, z - ze);
}

/** Khoảng cách Trái Đất – Mặt Trời (AU) */
export function sunDistance(jd: number): number {
  return Math.hypot(...heliocentric('earth', centuries(jd)));
}
