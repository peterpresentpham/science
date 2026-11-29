/**
 * Tải dữ liệu bầu trời (d3-celestial, BSD-3: sao Hipparcos tới cấp 6, đường nối và ranh giới IAU của
 * các chòm, J2000), đổi sang toạ độ hoàng đạo J2000 và chỉ giữ phần trang hoàng đạo cần:
 *   - sao sáng hơn cấp 5,5 trong dải ±32° quanh hoàng đạo, và sao sáng hơn cấp 4,5 trong vòng 34° quanh
 *     cực Bắc hoàng đạo (đường đi của cực Bắc thiên cầu do tuế sai);
 *   - đường nối và ranh giới của các chòm trên đường đi của Mặt Trời;
 *   - các điểm hoàng đạo cắt ranh giới chòm (Mặt Trời đứng trước chòm nào ở kinh độ nào).
 * Chạy: pnpm --filter @science/astro sky (cần mạng). Kết quả commit trong data/sky.json.
 */
import { writeFile } from 'node:fs/promises';

const COMMIT = '7e720a3de062059d4c5400a379146a601d9010e0';
const BASE = `https://raw.githubusercontent.com/ofrohn/d3-celestial/${COMMIT}/data`;
const EPS = (23.4392911 * Math.PI) / 180;
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const norm = (d) => ((d % 360) + 360) % 360;
const r2 = (v) => Math.round(v * 100) / 100;

async function get(name) {
  const res = await fetch(`${BASE}/${name}`);
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  return res.json();
}

/** Xích đạo (RA, Dec độ) → hoàng đạo J2000 (λ, β độ) */
function toEcliptic(ra, dec) {
  const a = rad(ra);
  const d = rad(dec);
  const lon = Math.atan2(Math.sin(a) * Math.cos(EPS) + Math.tan(d) * Math.sin(EPS), Math.cos(a));
  const lat = Math.asin(Math.sin(d) * Math.cos(EPS) - Math.cos(d) * Math.sin(EPS) * Math.sin(a));
  return [norm(deg(lon)), deg(lat)];
}
function toEquatorial(lon, lat) {
  const l = rad(lon);
  const b = rad(lat);
  const ra = Math.atan2(Math.sin(l) * Math.cos(EPS) - Math.tan(b) * Math.sin(EPS), Math.cos(l));
  const dec = Math.asin(Math.sin(b) * Math.cos(EPS) + Math.cos(b) * Math.sin(EPS) * Math.sin(l));
  return [deg(ra), deg(dec)];
}
/** Khoảng cách góc (độ) */
function sep([l1, b1], [l2, b2]) {
  const c =
    Math.sin(rad(b1)) * Math.sin(rad(b2)) +
    Math.cos(rad(b1)) * Math.cos(rad(b2)) * Math.cos(rad(l1 - l2));
  return deg(Math.acos(Math.min(1, Math.max(-1, c))));
}

/** Điểm trong đa giác (toạ độ RA [-180,180], Dec), thử cả RA ± 360 vì đa giác có thể vắt qua RA 0 */
function inPolygon(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
/** Nối liền RA của một vòng (bỏ bước nhảy ±360 khi vắt qua RA 180) */
function unwrap(ring) {
  const out = [ring[0]];
  for (let i = 1; i < ring.length; i++) {
    let [x, y] = ring[i];
    const px = out[i - 1][0];
    while (x - px > 180) x -= 360;
    while (x - px < -180) x += 360;
    out.push([x, y]);
  }
  return out;
}
function inFeature(f, ra, dec) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const ras = [ra, ra - 360, ra + 360];
  return polys.some((p) => {
    const ring = unwrap(p[0]);
    return ras.some((x) => inPolygon(ring, x, dec));
  });
}

const [stars, names, lines, bounds] = await Promise.all([
  get('stars.6.json'),
  get('starnames.json'),
  get('constellations.lines.json'),
  get('constellations.bounds.json'),
]);

// Các điểm hoàng đạo cắt ranh giới chòm (bước 0,01°)
const STEP = 0.01;
const crossings = [];
let prev = null;
for (let i = 0; i < 360 / STEP; i++) {
  const lon = i * STEP;
  const [ra, dec] = toEquatorial(lon, 0);
  const hits = bounds.features.filter((f) => inFeature(f, ra > 180 ? ra - 360 : ra, dec));
  if (hits.length !== 1)
    throw new Error(`λ=${lon}: ${hits.map((h) => h.id).join(',')} (${hits.length} chòm)`);
  const id = hits[0].id;
  if (id !== prev) crossings.push([r2(lon), id]);
  prev = id;
}
// Bỏ mốc ở 0° nếu chòm cuối vòng trùng chòm đầu (Song Ngư vắt qua điểm xuân phân J2000)
if (crossings.length > 1 && crossings.at(-1)[1] === crossings[0][1]) crossings.shift();
const ZODIAC = [...new Set(crossings.map(([, id]) => id))];
console.log('Chòm trên hoàng đạo:', crossings.map(([l, id]) => `${id}@${l}`).join(' '));

const keep = [];
for (const f of stars.features) {
  const [ra, dec] = f.geometry.coordinates;
  const [lon, lat] = toEcliptic(ra, dec);
  const mag = f.properties.mag;
  const nearEcliptic = Math.abs(lat) <= 32 && mag <= 5.5;
  const nearPole = sep([lon, lat], [0, 90]) <= 34 && mag <= 4.5;
  if (nearEcliptic || nearPole) keep.push([f.id, r2(lon), r2(lat), mag]);
}
const named = {};
for (const [hip, , , mag] of keep) {
  const n = names[hip];
  if (n?.name && mag <= 3.5) named[hip] = n.name;
}
// Vài sao từng (hoặc sẽ) là sao Bắc Cực, giữ tên dù hơi mờ
for (const hip of [11767, 68756, 91262, 102098, 105199, 116727, 86032, 75097]) {
  if (names[hip]?.name) named[hip] = names[hip].name;
}

// Chòm có đường nối cần vẽ: chòm hoàng đạo và chòm quanh cực
const POLE_CONS = ['UMi', 'Dra', 'Cep', 'Lyr', 'Cyg', 'Her', 'UMa', 'Cas'];
const lineOut = {};
for (const f of lines.features) {
  if (!ZODIAC.includes(f.id) && !POLE_CONS.includes(f.id)) continue;
  lineOut[f.id] = f.geometry.coordinates.map((seg) =>
    seg.map(([ra, dec]) => toEcliptic(ra, dec).map(r2))
  );
}
const boundOut = {};
for (const f of bounds.features) {
  if (!ZODIAC.includes(f.id)) continue;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  boundOut[f.id] = polys.map((p) => p[0].map(([ra, dec]) => toEcliptic(ra, dec).map(r2)));
}

const out = {
  source: {
    name: 'd3-celestial (Olaf Frohn), BSD-3-Clause',
    url: `https://github.com/ofrohn/d3-celestial/tree/${COMMIT}/data`,
    note: 'Hipparcos stars to mag 6, IAU constellation boundaries and lines, converted to ecliptic J2000',
  },
  crossings,
  stars: keep.sort((a, b) => a[3] - b[3]),
  names: named,
  lines: lineOut,
  bounds: boundOut,
};
await writeFile(new URL('../data/sky.json', import.meta.url), JSON.stringify(out) + '\n');
console.log(
  `✓ ${keep.length} sao, ${Object.keys(named).length} tên, ${Object.keys(lineOut).length} chòm có đường nối`
);
