import { planetDistance, sunDistance } from './planets';

/**
 * "Bác sĩ đỡ đẻ hay Sao Hoả?": so lực hấp dẫn và lực thuỷ triều mà một em bé mới sinh chịu từ các vật
 * quanh nó. Lực hấp dẫn F = G·M·m / r². Lực thuỷ triều (chênh lệch gia tốc giữa hai đầu em bé, dài L):
 * Δa ≈ 2·G·M·L / r³. Trái Đất và em bé cùng "rơi" về phía Mặt Trời hay Sao Mộc, nên thứ thật sự tác
 * động lên cơ thể là lực thuỷ triều, không phải lực hút tổng.
 */
export const G = 6.674e-11;
export const AU = 1.495978707e11;
export const BABY_KG = 3.5;
export const BABY_M = 0.5;

export const GRAVITY_BODIES = [
  'doctor',
  'building',
  'moon',
  'sun',
  'venus',
  'mars',
  'jupiter',
  'saturn',
] as const;
export type GravityBody = (typeof GRAVITY_BODIES)[number];

/** Khối lượng (kg), NASA planetary fact sheet; bác sĩ 70 kg; toà bệnh viện 10.000 tấn */
export const BODY_MASS: Record<GravityBody, number> = {
  doctor: 70,
  building: 1e7,
  moon: 7.342e22,
  sun: 1.989e30,
  venus: 4.867e24,
  mars: 6.417e23,
  jupiter: 1.898e27,
  saturn: 5.683e26,
};

/** Khoảng cách trung bình Trái Đất – Mặt Trăng (m) */
export const MOON_DISTANCE = 3.844e8;
/** Khoảng cách từ em bé tới khối tâm toà nhà (m) */
export const BUILDING_DISTANCE = 30;

/** Khoảng cách (m) tới từng vật vào ngày `jd`; bác sĩ ở `doctorM` mét */
export function distances(jd: number, doctorM: number): Record<GravityBody, number> {
  return {
    doctor: doctorM,
    building: BUILDING_DISTANCE,
    moon: MOON_DISTANCE,
    sun: sunDistance(jd) * AU,
    venus: planetDistance('venus', jd) * AU,
    mars: planetDistance('mars', jd) * AU,
    jupiter: planetDistance('jupiter', jd) * AU,
    saturn: planetDistance('saturn', jd) * AU,
  };
}

/** Lực hấp dẫn (N) lên em bé */
export const pull = (massKg: number, r: number, m = BABY_KG) => (G * massKg * m) / (r * r);

/** Chênh lệch gia tốc (m/s²) giữa hai đầu em bé dài `len` */
export const tidal = (massKg: number, r: number, len = BABY_M) => (2 * G * massKg * len) / r ** 3;

export type GravityRow = { id: GravityBody; distance: number; pull: number; tidal: number };

export function gravityTable(jd: number, doctorM = 0.5): GravityRow[] {
  const d = distances(jd, doctorM);
  return GRAVITY_BODIES.map((id) => ({
    id,
    distance: d[id],
    pull: pull(BODY_MASS[id], d[id]),
    tidal: tidal(BODY_MASS[id], d[id]),
  }));
}
