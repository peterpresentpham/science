// Chép dữ liệu từ @science/data sang public/ để phục vụ tĩnh:
// - dist/elements/*.json → public/data/elements (panel tải bằng fetch)
// - images/*.webp        → public/images/elements (ảnh nguyên tố, đã nén sẵn và commit trong @science/data)
// - compounds/sdf/*.sdf  → public/data/compounds (cấu trúc hợp chất từ PubChem, trình xem 3D tải khi cần)
// - dist/learning/*.json → public/data/learning (bài học, quiz, bộ thẻ của GPT; /learn tải khi cần)
// - dist/nuclides.json   → public/data/nuclides.json (bản đồ hạt nhân, tải khi cuộn tới)
// - @rdkit/rdkit/dist    → public/rdkit (RDKit.js + WASM ≈ 7,5 MB, chỉ tải ở trang Dựng phân tử)
import { access, copyFile, cp, mkdir, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const data = join(here, '..', '..', '..', 'packages', 'data');
const pub = join(here, '..', 'public');

async function sync(src, dest, filter) {
  await rm(dest, { recursive: true, force: true });
  await mkdir(dest, { recursive: true });
  await cp(src, dest, { recursive: true, filter });
}

await sync(join(data, 'dist', 'elements'), join(pub, 'data', 'elements'));
await sync(join(data, 'images'), join(pub, 'images', 'elements'), (f) => !f.endsWith('.json'));
await sync(join(data, 'dist', 'learning'), join(pub, 'data', 'learning'));
await sync(join(data, 'compounds', 'sdf'), join(pub, 'data', 'compounds'));
// Cấu trúc protein rút gọn (PDB) của @science/bio cho trình xem 3D
await sync(join(data, '..', 'bio', 'structures'), join(pub, 'data', 'structures'));
// Bản đồ bề mặt hành tinh và danh sách sao của @science/astro cho trang Hệ Mặt Trời
await sync(join(data, '..', 'astro', 'textures'), join(pub, 'data', 'textures'));
// Ảnh thật có ghi công (@science/photos); dừng nếu thiếu ảnh nào trong danh sách
const photos = join(data, '..', 'photos');
for (const key of Object.keys(
  JSON.parse(await readFile(join(photos, 'data', 'sizes.json'), 'utf8'))
))
  for (const w of [480, 1200]) await access(join(photos, 'images', `${key}-${w}.webp`));
await rm(join(pub, 'images', 'astro'), { recursive: true, force: true });
await rm(join(pub, 'images', 'plants'), { recursive: true, force: true });
await sync(join(photos, 'images'), join(pub, 'images', 'photos'));
await copyFile(join(data, 'dist', 'nuclides.json'), join(pub, 'data', 'nuclides.json'));
// RDKit: tìm gói qua Node resolution (pnpm đặt trong node_modules/.pnpm), chỉ chép .js và .wasm
const rdkitDist = dirname(createRequire(import.meta.url).resolve('@rdkit/rdkit'));
await sync(rdkitDist, join(pub, 'rdkit'), (f) => !f.endsWith('.d.ts'));
console.log(
  '✓ synced element data → public/data/elements, photos → public/images/elements, SDF → public/data/compounds, RDKit → public/rdkit'
);
