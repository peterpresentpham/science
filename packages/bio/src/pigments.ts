/**
 * Màu lá từ sắc tố: phổ hấp thụ gần đúng của từng sắc tố → phổ ánh sáng lá hắt lại → màu sRGB.
 *
 * MÔ HÌNH GẦN ĐÚNG để minh hoạ:
 * - Phổ hấp thụ dựng từ các đỉnh hấp thụ đã biết của sắc tố trong lá sống (in vivo), mỗi đỉnh là một
 *   hàm Gauss. Diệp lục a: ~435 và ~675 nm; diệp lục b: ~460 và ~645 nm; carotenoid: dải ba đỉnh
 *   425/450/480 nm; anthocyanin (cyanidin trong lá): một dải rộng quanh ~535 nm. Vị trí đỉnh theo
 *   tài liệu giáo khoa (HyperPhysics "Light absorption for photosynthesis"; Bristol "Molecule of the
 *   Month: Chlorophyll"); độ rộng là ước lượng, không phải số đo.
 * - Lá như một lớp mờ đục: ánh sáng đi vào, bị sắc tố hấp thụ theo Beer–Lambert, phần còn lại tán xạ
 *   ra ngoài. Màu cấu trúc (thu hải đường lam) cộng thêm một đỉnh phản xạ ở bề mặt, trước khi ánh sáng
 *   bị sắc tố hấp thụ.
 * - Đổi phổ sang màu: hàm ghép màu CIE 1931 theo xấp xỉ nhiều hàm Gauss của Wyman, Sloan & Shirley
 *   (JCGT 2013), nguồn sáng là vật đen 6500 K (gần D65), rồi XYZ → sRGB.
 */

export type PigmentId = 'chlorophyllA' | 'chlorophyllB' | 'carotenoid' | 'anthocyanin';
export const PIGMENTS: readonly PigmentId[] = [
  'chlorophyllA',
  'chlorophyllB',
  'carotenoid',
  'anthocyanin',
];

/** Lượng sắc tố (đơn vị tương đối, 0 = không có) và độ mạnh màu cấu trúc (0–1) */
export type PigmentMix = Record<PigmentId, number> & { structural?: number };

export const WL_MIN = 400;
export const WL_MAX = 700;
export const WL_STEP = 5;
export const WAVELENGTHS: readonly number[] = Array.from(
  { length: (WL_MAX - WL_MIN) / WL_STEP + 1 },
  (_, i) => WL_MIN + i * WL_STEP
);

const gauss = (x: number, mu: number, sigma: number) => Math.exp(-0.5 * ((x - mu) / sigma) ** 2);
type Peak = readonly [center: number, height: number, width: number];

const PEAKS: Record<PigmentId, readonly Peak[]> = {
  chlorophyllA: [
    [410, 0.55, 14],
    [435, 1, 17],
    [620, 0.16, 16],
    [675, 0.8, 13],
    // Hấp thụ yếu nhưng rộng ở vùng lục: trong lá thật ánh sáng đi đường dài nên vùng này vẫn bị
    // nuốt phần lớn (lá chỉ hắt lại khoảng 10–20% ánh sáng lục)
    [550, 0.1, 55],
  ],
  chlorophyllB: [
    [460, 1, 15],
    [600, 0.08, 14],
    [645, 0.55, 11],
  ],
  carotenoid: [
    [425, 0.6, 11],
    [450, 1, 13],
    [480, 0.85, 12],
  ],
  anthocyanin: [[535, 1, 36]],
};

/** Độ hấp thụ tương đối (đỉnh cao nhất = 1) của một sắc tố ở bước sóng `nm` */
export function absorbance(pigment: PigmentId, nm: number): number {
  return PEAKS[pigment].reduce((s, [mu, h, w]) => s + h * gauss(nm, mu, w), 0);
}

/** Bước sóng có độ hấp thụ lớn nhất của sắc tố (nm), quét theo WL_STEP */
export function peakWavelength(pigment: PigmentId): number {
  let best = WL_MIN;
  for (const nm of WAVELENGTHS) if (absorbance(pigment, nm) > absorbance(pigment, best)) best = nm;
  return best;
}

/** Phản xạ của lá khi không có sắc tố (thành tế bào, khoảng khí tán xạ ánh sáng) */
const BASE_REFLECTANCE = 0.52;
/** Hệ số đổi "lượng sắc tố" ra độ hấp thụ của cả lá */
const OPTICAL_DEPTH = 2.4;
/** Màu cấu trúc: đỉnh phản xạ xanh lam do các lớp mỏng xếp chồng (iridoplast) */
const STRUCTURAL: Peak = [465, 0.55, 24];
const GLOSS = 0.045;

/** Phần ánh sáng lá hắt lại ở bước sóng `nm` (0–1) */
export function reflectance(mix: PigmentMix, nm: number): number {
  const a = PIGMENTS.reduce((s, p) => s + mix[p] * absorbance(p, nm), 0);
  const body = BASE_REFLECTANCE * Math.pow(10, -OPTICAL_DEPTH * a);
  const s = mix.structural ?? 0;
  // Lớp cutin bóng ở mặt lá hắt lại vài phần trăm ánh sáng mọi màu, nên lá không bao giờ "đặc" màu
  const surface = GLOSS + s * STRUCTURAL[1] * gauss(nm, STRUCTURAL[0], STRUCTURAL[2]);
  // Phần không bị bề mặt hắt lại mới đi vào thân lá
  return Math.min(1, surface + (1 - surface) * body);
}

/** Phần ánh sáng nhìn thấy mà lá hấp thụ, tính trung bình theo bước sóng (0–1) */
export function absorbedFraction(mix: PigmentMix): number {
  const r = WAVELENGTHS.reduce((s, nm) => s + reflectance(mix, nm), 0) / WAVELENGTHS.length;
  return 1 - r;
}

/* ---------- Phổ → màu ---------- */

/** Gauss hai nửa (độ rộng trái/phải khác nhau) */
const g2 = (x: number, mu: number, s1: number, s2: number) =>
  Math.exp(-0.5 * ((x - mu) / (x < mu ? s1 : s2)) ** 2);

/** Hàm ghép màu CIE 1931, xấp xỉ của Wyman, Sloan & Shirley (2013) */
export function cieXYZ(nm: number): [number, number, number] {
  return [
    1.056 * g2(nm, 599.8, 37.9, 31.0) +
      0.362 * g2(nm, 442.0, 16.0, 26.7) -
      0.065 * g2(nm, 501.1, 20.4, 26.2),
    0.821 * g2(nm, 568.8, 46.9, 40.5) + 0.286 * g2(nm, 530.9, 16.3, 31.1),
    1.217 * g2(nm, 437.0, 11.8, 36.0) + 0.681 * g2(nm, 459.0, 26.0, 13.8),
  ];
}

/** Phổ vật đen (tương đối) ở nhiệt độ T */
function planck(nm: number, T: number) {
  const l = nm * 1e-9;
  return 1 / (l ** 5 * (Math.exp(1.4388e-2 / (l * T)) - 1));
}

// Tích phân trên dải 380–780 nm để màu trắng ra đúng trắng; ngoài 400–700 lá coi như phẳng
const FULL = Array.from({ length: 81 }, (_, i) => 380 + i * 5);
const ILLUM = FULL.map((nm) => planck(nm, 6500));
const CMF = FULL.map(cieXYZ);
const WHITE = FULL.reduce(
  (acc, _, i) => acc.map((v, k) => v + ILLUM[i]! * CMF[i]![k]!) as [number, number, number],
  [0, 0, 0] as [number, number, number]
);

/** Phổ phản xạ → XYZ, chuẩn hoá để vật phản xạ 100% có Y = 1 */
export function spectrumToXYZ(r: (nm: number) => number): [number, number, number] {
  const out: [number, number, number] = [0, 0, 0];
  FULL.forEach((nm, i) => {
    const v = r(Math.min(WL_MAX, Math.max(WL_MIN, nm))) * ILLUM[i]!;
    for (let k = 0; k < 3; k++) out[k]! += v * CMF[i]![k]!;
  });
  return out.map((v) => v / WHITE[1]) as [number, number, number];
}

const toSrgb = (c: number) => {
  const v = Math.min(1, Math.max(0, c));
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
};

/** XYZ → sRGB 0–255. Cân trắng theo nguồn sáng, rồi ma trận chuẩn sRGB (D65). */
export function xyzToRgb([X, Y, Z]: [number, number, number]): [number, number, number] {
  // Đưa trắng của nguồn sáng về trắng D65 (von Kries đơn giản trên XYZ)
  const wx = WHITE[0] / WHITE[1];
  const wz = WHITE[2] / WHITE[1];
  const x = (X * 0.95047) / wx;
  const z = (Z * 1.08883) / wz;
  const r = 3.2406 * x - 1.5372 * Y - 0.4986 * z;
  const g = -0.9689 * x + 1.8758 * Y + 0.0415 * z;
  const b = 0.0557 * x - 0.204 * Y + 1.057 * z;
  return [r, g, b].map((c) => Math.round(toSrgb(c) * 255)) as [number, number, number];
}

export const rgbHex = ([r, g, b]: [number, number, number]) =>
  `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;

/** Màu (hex) của lá có hỗn hợp sắc tố `mix` dưới ánh sáng ban ngày */
export function leafColor(mix: PigmentMix): string {
  return rgbHex(xyzToRgb(spectrumToXYZ((nm) => reflectance(mix, nm))));
}

/**
 * Màu hiển thị của một bước sóng đơn sắc, để vẽ dải cầu vồng trên trục đồ thị. Dùng xấp xỉ quen
 * thuộc của Dan Bruton (nội suy tuyến tính giữa các mốc màu), vì màu đơn sắc thật nằm ngoài gam sRGB.
 */
export function wavelengthColor(nm: number): string {
  const [r, g, b]: [number, number, number] =
    nm < 440
      ? [(440 - nm) / 60, 0, 1]
      : nm < 490
        ? [0, (nm - 440) / 50, 1]
        : nm < 510
          ? [0, 1, (510 - nm) / 20]
          : nm < 580
            ? [(nm - 510) / 70, 1, 0]
            : nm < 645
              ? [1, (645 - nm) / 65, 0]
              : [1, 0, 0];
  // Mờ dần ở hai đầu, nơi mắt kém nhạy
  const edge =
    nm < 420 ? 0.3 + (0.7 * (nm - 380)) / 40 : nm > 680 ? 0.3 + (0.7 * (780 - nm)) / 100 : 1;
  return rgbHex(
    [r, g, b].map((c) => Math.round(255 * (c * edge) ** 0.8)) as [number, number, number]
  );
}
