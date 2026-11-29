/**
 * Đoán mò sẽ đúng bao nhiêu? Phân phối nhị thức cho `n` lần thử, mỗi lần xác suất trúng `p`. Dùng để
 * thấy kết quả của nhà chiêm tinh (chọn 1 trong 3 lá số) có vượt khỏi vùng may rủi hay không.
 */
export function binomialPmf(n: number, p: number): number[] {
  const out: number[] = new Array(n + 1);
  // Tính theo log để không tràn số với n lớn
  let logC = 0;
  for (let k = 0; k <= n; k++) {
    if (k > 0) logC += Math.log(n - k + 1) - Math.log(k);
    out[k] = Math.exp(logC + k * Math.log(p) + (n - k) * Math.log(1 - p));
  }
  return out;
}

/** Khoảng [lo, hi] chứa ít nhất `mass` xác suất, cắt đều hai đuôi */
export function chanceRange(n: number, p: number, mass = 0.95): [number, number] {
  const pmf = binomialPmf(n, p);
  const tail = (1 - mass) / 2;
  let lo = 0;
  let acc = 0;
  while (lo < n && acc + pmf[lo]! <= tail) acc += pmf[lo++]!;
  let hi = n;
  acc = 0;
  while (hi > 0 && acc + pmf[hi]! <= tail) acc += pmf[hi--]!;
  return [lo, hi];
}

/** Số lần trúng khi đoán mò `n` lần (rng trả số trong [0, 1)) */
export function simulateGuesses(n: number, p: number, rng: () => number = Math.random): number {
  let hits = 0;
  for (let i = 0; i < n; i++) if (rng() < p) hits++;
  return hits;
}
