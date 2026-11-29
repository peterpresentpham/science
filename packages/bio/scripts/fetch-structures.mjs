// Tải cấu trúc protein từ RCSB PDB và rút gọn để trình xem 3D tải nhanh. Chạy tay khi cần cập nhật
// (cần mạng): `pnpm --filter @science/bio structures`. Kết quả commit trong structures/.
//
// Rút gọn: chỉ giữ khung xương (N, CA, C, O) của các chuỗi protein, đủ để vẽ dạng ruy băng, và các
// phân tử đường gắn trên kháng thể (HETATM, bỏ nước). Dữ liệu PDB thuộc phạm vi công cộng (CC0).
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'structures');

const STRUCTURES = [
  {
    id: '1HZH',
    file: '1hzh.pdb',
    note: 'Human IgG1 b12, intact antibody (Saphire et al. 2001, Science 293:1155)',
  },
];
const BACKBONE = new Set([' N  ', ' CA ', ' C  ', ' O  ']);
const SUGARS = new Set(['NAG', 'BMA', 'MAN', 'GAL', 'FUC']);

for (const s of STRUCTURES) {
  const res = await fetch(`https://files.rcsb.org/download/${s.id}.pdb`);
  if (!res.ok) throw new Error(`${s.id}: HTTP ${res.status}`);
  const lines = (await res.text()).split('\n');
  const keep = lines.filter(
    (l) =>
      (l.startsWith('ATOM  ') && BACKBONE.has(l.slice(12, 16))) ||
      (l.startsWith('HETATM') && SUGARS.has(l.slice(17, 20))) ||
      l.startsWith('TER') ||
      l.startsWith('HELIX') ||
      l.startsWith('SHEET')
  );
  const header = [
    `REMARK   0 ${s.id} from RCSB PDB (https://www.rcsb.org/structure/${s.id}), CC0.`,
    `REMARK   0 ${s.note}. Trimmed to backbone atoms and glycans.`,
  ];
  await writeFile(join(out, s.file), [...header, ...keep, 'END', ''].join('\n'));
  console.log(`✓ ${s.file}: ${keep.length} lines`);
}
