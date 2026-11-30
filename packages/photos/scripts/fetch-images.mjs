// Tải ảnh thật từ Wikimedia Commons (hoặc iNaturalist), nén WebP hai cỡ vào images/<bộ>/, ghi kích thước
// vào data/sizes.json. Mỗi bộ ảnh là một file data/<bộ>.json. Kết quả được commit; chỉ chạy lại khi đổi
// danh sách (cần mạng):
//   pnpm --filter @science/photos images            # chỉ ảnh còn thiếu
//   pnpm --filter @science/photos images --force    # tải lại tất cả
// `quality`: chất lượng WebP (mặc định 74); ảnh sao trời cần cao hơn để không mất sao mờ.
// Dừng nếu giấy phép ở nguồn khác giấy phép đã duyệt. `commonsLicense`: nhãn API trả về khi trang
// ảnh ghi nhiều giấy phép và ta ghi công theo giấy phép chặt hơn.
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import sharp from 'sharp';

const ROOT = join(import.meta.dirname, '..');
const OUT = join(ROOT, 'images');
const FORCE = process.argv.includes('--force');
const UA = 'science-site-build/1.0';
const SIZES = [480, 1200];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    await sleep(4000);
    const res = await fetch(url, {
      headers: { 'User-Agent': UA },
      signal: AbortSignal.timeout(90_000),
    });
    if (res.ok) return res;
    if (res.status !== 429 && res.status !== 503) throw new Error(`HTTP ${res.status}: ${url}`);
    const wait = Number(res.headers.get('retry-after')) || 30 * attempt;
    console.warn(`HTTP ${res.status}: chờ ${wait} giây`);
    await sleep(wait * 1000);
  }
  throw new Error('Commons giới hạn tốc độ, dừng sau 5 lần thử');
}

const SETS = (await readdir(join(ROOT, 'data')))
  .filter((f) => f.endsWith('.json') && f !== 'sizes.json')
  .map((f) => f.slice(0, -5));
// Khoá `<bộ>/<id>` cũng là đường dẫn ảnh. Ảnh iNaturalist không có tên file: dùng mã ảnh để nhận biết
const photos = (
  await Promise.all(
    SETS.map(async (set) => {
      await mkdir(join(OUT, set), { recursive: true });
      const list = JSON.parse(await readFile(join(ROOT, 'data', `${set}.json`), 'utf8'));
      return list.map((a) => ({
        ...a,
        id: `${set}/${a.id}`,
        key: a.file ?? `inaturalist:${a.inaturalist.photo}`,
      }));
    })
  )
).flat();
const sizesPath = join(ROOT, 'data', 'sizes.json');
const sizes = existsSync(sizesPath) ? JSON.parse(await readFile(sizesPath, 'utf8')) : {};

const todo = photos.filter(
  (a) =>
    FORCE ||
    sizes[a.id]?.file !== a.key ||
    SIZES.some((s) => !existsSync(join(OUT, `${a.id}-${s}.webp`)))
);
console.log(`Cần tải ${todo.length} ảnh`);

/** id → link tải; chỉ chứa ảnh đã khớp giấy phép */
const urls = new Map();

const commons = todo.filter((a) => a.file);
for (let i = 0; i < commons.length; i += 20) {
  const batch = commons.slice(i, i + 20);
  const api = new URL('https://commons.wikimedia.org/w/api.php');
  api.search = new URLSearchParams({
    action: 'query',
    format: 'json',
    titles: batch.map((a) => `File:${a.file}`).join('|'),
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiextmetadatafilter: 'LicenseShortName',
    iiurlwidth: '1280',
  }).toString();
  const { query } = await (await get(api)).json();
  const pages = new Map(Object.values(query.pages).map((p) => [p.title, p.imageinfo?.[0]]));
  for (const a of batch) {
    const info = pages.get(`File:${a.file}`);
    if (!info) throw new Error(`Không thấy ảnh: ${a.file}`);
    const license = info.extmetadata.LicenseShortName?.value;
    if (license !== (a.commonsLicense ?? a.license))
      throw new Error(`${a.id}: Commons ghi "${license}", đã duyệt "${a.license}"`);
    urls.set(a.id, info.thumburl ?? info.url);
  }
}

// iNaturalist: chỉ nhận ảnh CC BY (4.0) của quan sát đã được cộng đồng xác nhận loài
for (const a of todo.filter((x) => x.inaturalist)) {
  const { observation, photo } = a.inaturalist;
  const res = await get(`https://api.inaturalist.org/v1/observations/${observation}`);
  const obs = (await res.json()).results[0];
  const info = obs?.photos.find((p) => p.id === photo);
  if (!info) throw new Error(`${a.id}: không thấy ảnh iNaturalist ${photo}`);
  if (obs.quality_grade !== 'research') throw new Error(`${a.id}: loài chưa được xác nhận`);
  if (info.license_code !== 'cc-by' || a.license !== 'CC BY 4.0')
    throw new Error(`${a.id}: iNaturalist ghi "${info.license_code}", đã duyệt "${a.license}"`);
  urls.set(a.id, info.url.replace('/square.', '/original.'));
}

// Đến đây mọi giấy phép đã khớp, bắt đầu tải
for (const a of todo) {
  const buf = Buffer.from(await (await get(urls.get(a.id))).arrayBuffer());
  let out;
  for (const s of SIZES) {
    out = await sharp(buf, { failOn: 'none' })
      .rotate()
      .resize({ width: s, height: s, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .webp({ quality: a.quality ?? 74, effort: 6 })
      .toFile(join(OUT, `${a.id}-${s}.webp`));
  }
  sizes[a.id] = { file: a.key, w: out.width, h: out.height };
  await writeFile(sizesPath, `${JSON.stringify(sizes, null, 2)}\n`);
  console.log(`✓ ${a.id} ${out.width}×${out.height}, ${(out.size / 1024).toFixed(0)} KB`);
}
