import { BufferAttribute, BufferGeometry } from 'three';

import { clamp, mix } from './math';

/** Độ lệch dị thường tâm sai của các đỉnh đường quỹ đạo: dày đặc quanh hành tinh, thưa dần ra xa */
export function orbitGeometry() {
  const half: number[] = [1e-7];
  while (half.at(-1)! < Math.PI)
    half.push(Math.min(Math.PI, half.at(-1)! * 1.12, half.at(-1)! + 0.008));
  const deltas = [...half.map((d) => -d).reverse(), 0, ...half];
  const delta = new Float32Array(deltas.length * 2);
  const side = new Float32Array(deltas.length * 2);
  const index: number[] = [];
  deltas.forEach((d, i) => {
    delta.set([d, d], i * 2);
    side.set([-1, 1], i * 2);
    if (i > 0) {
      const a = (i - 1) * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(deltas.length * 6), 3));
  g.setAttribute('aDelta', new BufferAttribute(delta, 1));
  g.setAttribute('aSide', new BufferAttribute(side, 1));
  g.setIndex(index);
  return g;
}

/** Chỉ số màu B−V → màu gần đúng của sao */
export function starColor(bv: number): [number, number, number] {
  const t = clamp((bv + 0.3) / 1.9, 0, 1);
  return t < 0.4
    ? [mix(0.66, 1, t / 0.4), mix(0.78, 0.97, t / 0.4), 1]
    : [1, mix(0.97, 0.68, (t - 0.4) / 0.6), mix(1, 0.42, (t - 0.4) / 0.6)];
}
