export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Nội suy theo thang log: hợp với các đại lượng chênh nhau hàng nghìn lần */
export const mixLog = (a: number, b: number, t: number) =>
  Math.exp(mix(Math.log(a), Math.log(b), t));
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const wrapPi = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

/**
 * Một quãng bay camera, t từ 0 tới 1: lùi ra xa cho thấy cả nơi đi và nơi đến, dời tâm nhìn, rồi tiến vào.
 * `pan` là phần quãng đường tâm nhìn đã đi, `turn` là phần góc đã xoay.
 */
export function flightAt(t: number, from: number, peak: number, to: number) {
  const out = ease(clamp(t / 0.42, 0, 1));
  const inn = ease(clamp((t - 0.3) / 0.7, 0, 1));
  return {
    pan: ease(clamp(t / 0.62, 0, 1)),
    logD: mix(mix(from, peak, out), to, inn),
    turn: ease(t),
  };
}
