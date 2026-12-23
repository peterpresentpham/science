/**
 * Tải dữ liệu cho trang Dải Ngân Hà vào textures/ (có commit):
 *   - galaxy.webp, galaxy-hi.webp: hình minh hoạ nhìn từ cực Bắc thiên hà, NASA/JPL-Caltech/ESO/R. Hurt
 *     (eso1339g, CC BY 4.0). Mặt Trời ở (0,5; 0,691) theo bản có chú thích eso1339e;
 *   - near-stars.json: sao nhìn được bằng mắt thường kèm khoảng cách, HYG Database v4.1 (CC BY-SA 4.0);
 *   - globulars.json: 157 cụm sao cầu, Harris (1996, bản 2010).
 * Chạy: pnpm --filter @science/astro galaxy (cần mạng).
 */
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import sharp from 'sharp';

const OUT = join(import.meta.dirname, '..', 'textures');
const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
};
const rad = (d) => (d * Math.PI) / 180;

const img = Buffer.from(
  await (await get('https://cdn.eso.org/images/large/eso1339g.jpg')).arrayBuffer()
);
await Promise.all([
  sharp(img).resize(2048, 2048).webp({ quality: 80 }).toFile(join(OUT, 'galaxy.webp')),
  sharp(img).resize(4096, 4096).webp({ quality: 78 }).toFile(join(OUT, 'galaxy-hi.webp')),
]);

/** Xích đạo J2000 (độ) → vector đơn vị thiên hà: x về tâm thiên hà, y theo chiều quay, z về cực Bắc */
const NGP = [rad(192.85948), rad(27.12825)];
const L_NCP = rad(122.93192);
function galactic(raDeg, decDeg) {
  const a = rad(raDeg) - NGP[0];
  const d = rad(decDeg);
  const sb = Math.sin(d) * Math.sin(NGP[1]) + Math.cos(d) * Math.cos(NGP[1]) * Math.cos(a);
  const b = Math.asin(sb);
  const l =
    L_NCP -
    Math.atan2(
      Math.cos(d) * Math.sin(a),
      Math.sin(d) * Math.cos(NGP[1]) - Math.cos(d) * Math.sin(NGP[1]) * Math.cos(a)
    );
  return [Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b)];
}

const csv = await (
  await get(
    'https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv'
  )
).text();
const [head, ...lines] = csv.trim().split('\n');
const col = Object.fromEntries(head.split(',').map((c, i) => [c.replaceAll('"', '').trim(), i]));
const sig = (v) => Number(v.toPrecision(4));
const stars = lines
  .map((l) => l.replaceAll('"', '').split(','))
  // 100000 pc là giá trị quy ước khi không có thị sai
  .filter((c) => Number(c[col.dist]) > 0 && Number(c[col.dist]) < 2000 && Number(c[col.mag]) <= 6.5)
  .map((c) => {
    const d = Number(c[col.dist]);
    const v = galactic(Number(c[col.ra]) * 15, Number(c[col.dec]));
    // Toạ độ quanh Mặt Trời (pc), cấp sao tuyệt đối, chỉ số màu B−V
    return [...v.map((x) => sig(x * d)), sig(Number(c[col.absmag])), sig(Number(c[col.ci]) || 0.6)];
  });
await writeFile(join(OUT, 'near-stars.json'), JSON.stringify(stars.flat()));

const harris = await (await get('https://physics.mcmaster.ca/~harris/mwgc.dat')).text();
const globulars = [];
for (const line of harris.split('\n')) {
  // Bảng 1: … RA(3) DEC(3) L B R_Sun R_gc X Y Z; dừng khi tới bảng 2
  if (/^\s*ID\s+\[Fe\/H\]/.test(line)) break;
  const m = line.match(
    /^ (.{10}).*?\d\d \d\d [\d.]+\s+[+-]\d\d \d\d [\d.]+\s+([\d.]+)\s+(-?[\d.]+)\s+([\d.]+)\s/
  );
  if (!m) continue;
  const [l, b, d] = [m[2], m[3], m[4]].map(Number);
  const c = Math.cos(rad(b));
  globulars.push(
    ...[c * Math.cos(rad(l)), c * Math.sin(rad(l)), Math.sin(rad(b))].map((x) => sig(x * d))
  );
}
await writeFile(join(OUT, 'globulars.json'), JSON.stringify(globulars));
console.log(`✓ ${stars.length} sao gần, ${globulars.length / 3} cụm sao cầu, hình thiên hà`);
