/**
 * Tải bản đồ bề mặt cho trang Hệ Mặt Trời, chỉnh nhẹ rồi nén WebP vào textures/ (có commit):
 *   - Mặt Trời, hành tinh, Mặt Trăng, vành Sao Thổ: Solar System Scope (CC BY 4.0, dựa trên
 *     dữ liệu NASA);
 *   - Io, Europa, Ganymede, Callisto, Titan, Enceladus, Iapetus, Sao Diêm Vương, Charon: NASA 3D Resources (không có bản quyền);
 *   - stars.json: sao Hipparcos tới cấp 6 của d3-celestial (BSD-3), toạ độ hoàng đạo J2000.
 * Mỗi bản đồ có hai cỡ: `<tên>.webp` (1024 px, tải ngay) và `<tên>-hi.webp` (tải khi bay lại gần).
 * Chỉnh sửa: vá hai cực đen của Io, cân lại nền của Callisto, tô màu ba ảnh đen trắng (Europa, Ganymede,
 * Callisto), giảm độ đỏ của Sao Hoả, làm nhạt Sao Hải Vương cho gần màu thật (Irwin và cs. 2024).
 * Chạy: pnpm --filter @science/astro textures (cần mạng).
 */
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import sharp from 'sharp';

const OUT = join(import.meta.dirname, '..', 'textures');
const SSS = 'https://www.solarsystemscope.com/textures/download';
const NASA =
  'https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/Images%20and%20Textures';
const STARS =
  'https://raw.githubusercontent.com/ofrohn/d3-celestial/7e720a3de062059d4c5400a379146a601d9010e0/data/stars.6.json';

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}
const image = async (url) => Buffer.from(await (await get(url)).arrayBuffer());
const sss = (f) => image(`${SSS}/${f}`);
const nasa = (n) => image(`${NASA}/${encodeURIComponent(n)}/${encodeURIComponent(n)}.jpg`);

const raw = (buf) =>
  sharp(buf).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
const wrap = ({ data, info }) =>
  sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
    .png()
    .toBuffer();

/** Áp hàm màu cho từng điểm ảnh */
async function mapPixels(buf, fn) {
  const r = await raw(buf);
  const { data } = r;
  const n = r.info.channels;
  for (let i = 0; i < data.length; i += n) {
    const c = fn(data[i], data[i + 1] ?? data[i], data[i + 2] ?? data[i]);
    for (let k = 0; k < Math.min(3, n); k++) data[i + k] = Math.max(0, Math.min(255, c[k]));
  }
  return wrap(r);
}
const mix = (a, b, t) => a + (b - a) * t;
const lum = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b;
/** Đen trắng → dải màu tối–sáng */
const tint = (dark, light) => (buf) =>
  mapPixels(buf, (r, g, b) => {
    const t = lum(r, g, b) / 255;
    return dark.map((d, i) => mix(d, light[i], t));
  });
const saturate = (s, gain) => (buf) =>
  mapPixels(buf, (r, g, b) => {
    const l = lum(r, g, b);
    return [r, g, b].map((v, i) => mix(l, v, s) * gain[i]);
  });

/** Hai cực không có dữ liệu (đen): kéo hàng hợp lệ gần nhất ra tới cực */
async function fillPoles(buf) {
  const r = await raw(buf);
  const { data, info } = r;
  const { width: w, height: h, channels: n } = info;
  const at = (x, y) => (y * w + x) * n;
  const dark = (x, y) => lum(data[at(x, y)], data[at(x, y) + 1], data[at(x, y) + 2]) < 45;
  for (let x = 0; x < w; x++)
    for (const [start, dir] of [
      [0, 1],
      [h - 1, -1],
    ]) {
      let y = start;
      while (dark(x, y) && Math.abs(y - start) < h / 6) y += dir;
      const src = at(x, y + 4 * dir);
      for (let k = start; k !== y + 4 * dir; k += dir)
        for (let c = 0; c < 3; c++) data[at(x, k) + c] = data[src + c];
    }
  return wrap(r);
}

/** Bỏ chênh lệch sáng tối diện rộng (các mảng chưa chụp được tô trắng), giữ chi tiết nhỏ */
async function flatten(buf, level = 105) {
  const r = await raw(buf);
  const low = await sharp(await wrap(r))
    .blur(35)
    .raw()
    .toBuffer();
  for (let i = 0; i < r.data.length; i++)
    r.data[i] = Math.max(0, Math.min(255, level + (r.data[i] - low[i]) * 1.1));
  return wrap(r);
}

/** Vùng chưa chụp rõ (gần trắng trơn): mượn địa hình của nửa kia, hoà mép cho khỏi lộ ranh giới */
async function borrow(buf, limit) {
  const r = await raw(buf);
  const { width: w, height: h, channels: n } = r.info;
  const src = Buffer.from(r.data);
  // 0 ở chỗ có ảnh thật, 1 ở chỗ trống; làm nhoè rộng rồi kéo lại để dải chuyển nằm trong vùng có ảnh
  const gap = await sharp(src, { raw: r.info })
    .extractChannel(0)
    .blur(w / 90)
    .threshold(limit)
    .blur(w / 70)
    .raw()
    .toBuffer();
  const hole = (x, y) => Math.min(1, (gap[y * w + x] / 255) * 2);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const t = hole(x, y);
      if (t === 0) continue;
      const far = (x + (w >> 1)) % w;
      const [bx, by] = [
        [far, y],
        [x, h - 1 - y],
        [far, h - 1 - y],
        [w - 1 - x, h - 1 - y],
      ].reduce((best, c) => (hole(...c) < hole(...best) ? c : best));
      for (let k = 0; k < Math.min(3, n); k++) {
        const i = (y * w + x) * n + k;
        r.data[i] = src[i] + (src[(by * w + bx) * n + k] - src[i]) * t;
      }
    }
  return wrap(r);
}

/** [tên, tải, cỡ lớn (null: chỉ một cỡ), chỉnh sửa] */
const MAPS = [
  ['sun', () => sss('2k_sun.jpg'), 2048],
  ['mercury', () => sss('8k_mercury.jpg'), 4096],
  ['venus', () => sss('4k_venus_atmosphere.jpg'), 2048],
  ['earth', () => sss('8k_earth_daymap.jpg'), 4096],
  ['earth-night', () => sss('8k_earth_nightmap.jpg'), 4096],
  ['earth-clouds', () => sss('8k_earth_clouds.jpg'), 4096],
  ['mars', () => sss('8k_mars.jpg'), 4096, saturate(0.68, [1.06, 1.06, 1.04])],
  ['jupiter', () => sss('8k_jupiter.jpg'), 4096],
  ['saturn', () => sss('8k_saturn.jpg'), 2048],
  ['uranus', () => sss('2k_uranus.jpg'), null],
  [
    'neptune',
    () => sss('2k_neptune.jpg'),
    2048,
    (b) =>
      mapPixels(b, (r, g, bl) => {
        const t = lum(r, g, bl) / 255;
        return [70 + 190 * t, 128 + 190 * t, 172 + 170 * t];
      }),
  ],
  ['moon', () => sss('8k_moon.jpg'), 4096, saturate(0.5, [1, 1, 1])],
  ['io', () => nasa('Jupiter - Io (A)'), 1440, fillPoles],
  ['europa', () => nasa('Jupiter - Europa'), 1440, tint([112, 74, 50], [250, 243, 228])],
  ['ganymede', () => nasa('Jupiter - Ganymede'), 1440, tint([52, 44, 38], [226, 216, 202])],
  [
    'callisto',
    () => nasa('Jupiter - Callisto'),
    1440,
    async (b) => tint([26, 21, 17], [232, 212, 186])(await flatten(b)),
  ],
  [
    'enceladus',
    () => nasa('Saturn - Enceladus'),
    1440,
    async (b) => tint([88, 100, 112], [255, 255, 255])(await flatten(await borrow(b, 238), 185)),
  ],
  ['iapetus', () => nasa('Saturn - Iapetus'), 1440, tint([44, 30, 20], [236, 228, 214])],
  ['pluto', () => nasa('Pluto'), 1440, saturate(0.7, [0.92, 0.9, 0.88])],
  ['charon', () => nasa('Pluto - Charon'), 1440, saturate(0.6, [1.1, 1.08, 1.08])],
  ['titan', () => nasa('Saturn - Titan'), null, saturate(0.62, [0.95, 1.15, 1.2])],
];

// Có tham số thì chỉ làm các bản đồ được nêu, ví dụ: textures pluto charon
const only = process.argv.slice(2);
const wanted = MAPS.filter(([n]) => !only.length || only.includes(n));

await mkdir(OUT, { recursive: true });
let total = 0;
const save = async (img, name) => {
  const p = join(OUT, name);
  await img.toFile(p);
  total += (await stat(p)).size;
};
await Promise.all(
  wanted.map(async ([name, load, hi, edit]) => {
    let buf = await load();
    if (edit) buf = await edit(buf);
    const out = (w, q) =>
      sharp(buf)
        .resize(w, w / 2, { fit: 'fill' })
        .webp({ quality: q });
    await save(out(1024, 80), `${name}.webp`);
    if (hi) await save(out(hi, 76), `${name}-hi.webp`);
  })
);

// Vành: chỉ cần một hàng điểm ảnh theo bán kính
await save(
  sharp(await sss('8k_saturn_ring_alpha.png'))
    .resize(2048, 4, { fit: 'fill' })
    .webp({ quality: 90, alphaQuality: 100 }),
  'saturn-ring.webp'
);

const EPS = (23.4392911 * Math.PI) / 180;
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const stars = (await (await get(STARS)).json()).features.map((f) => {
  const [ra, dec] = f.geometry.coordinates.map(rad);
  const lon = Math.atan2(
    Math.sin(ra) * Math.cos(EPS) + Math.tan(dec) * Math.sin(EPS),
    Math.cos(ra)
  );
  const lat = Math.asin(
    Math.sin(dec) * Math.cos(EPS) - Math.cos(dec) * Math.sin(EPS) * Math.sin(ra)
  );
  const r2 = (v) => Math.round(v * 100) / 100;
  // Phẳng: kinh độ, vĩ độ hoàng đạo, cấp sáng, chỉ số màu B−V
  return [
    r2((deg(lon) + 360) % 360),
    r2(deg(lat)),
    r2(f.properties.mag),
    r2(Number(f.properties.bv) || 0.6),
  ];
});
await writeFile(join(OUT, 'stars.json'), JSON.stringify(stars.flat()));
console.log(
  `✓ ${wanted.length} bản đồ (${(total / 1e6).toFixed(1)} MB), ${stars.length} sao → textures/`
);
