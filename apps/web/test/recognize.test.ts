import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

import type { MainModule } from '@rdkit/rdkit';
import compoundsJson from '@science/data/compounds.json';
import { beforeAll, describe, expect, it } from 'vitest';

import { buildIndex, canonicalKey } from '../src/lib/builder/recognize';

const dir = join(import.meta.dirname, '..', 'public', 'rdkit');
const compounds = compoundsJson as unknown as Array<{ cid: number; smiles: string | null }>;

// RDKit WASM không được commit (chép vào public/rdkit khi chạy sync-data): thiếu thì bỏ qua
describe.skipIf(!existsSync(join(dir, 'RDKit_minimal.js')))('nhận dạng chất bằng RDKit', () => {
  let rd: MainModule;
  let index: Map<string, number>;

  beforeAll(async () => {
    const init = createRequire(import.meta.url)('@rdkit/rdkit') as (o: {
      locateFile: (f: string) => string;
    }) => Promise<MainModule>;
    rd = await init({ locateFile: (f) => join(dir, f) });
    index = buildIndex(rd, compounds);
  }, 60_000);

  const cidOf = (smiles: string) => {
    const key = canonicalKey(rd, smiles);
    return key ? index.get(key) : undefined;
  };

  it('lập chỉ mục được toàn bộ thư viện, không trùng khoá', () => {
    const withSmiles = compounds.filter((c) => c.smiles).length;
    expect(index.size).toBe(withSmiles);
  });

  it('ethanol vẽ theo nhiều thứ tự, có hay không có H tường minh, đều ra CID 702', () => {
    for (const s of ['CCO', 'OCC', 'C(C)O', '[H]OC([H])([H])C([H])([H])[H]'])
      expect(cidOf(s), s).toBe(702);
  });

  it('benzen Kekulé và vòng thơm cho cùng một chất', () => {
    expect(cidOf('C1=CC=CC=C1')).toBeDefined();
    expect(cidOf('C1=CC=CC=C1')).toBe(cidOf('c1ccccc1'));
  });

  it('đồng phân lập thể coi là cùng chất', () => {
    expect(canonicalKey(rd, 'C[C@H](N)C(=O)O')).toBe(canonicalKey(rd, 'C[C@@H](N)C(=O)O'));
  });

  it('chất không có trong thư viện thì không khớp; SMILES sai thì null', () => {
    expect(cidOf('CC(C)(C)CC(C)(C)C')).toBeUndefined();
    expect(canonicalKey(rd, 'không-phải-smiles')).toBeNull();
    expect(canonicalKey(rd, 'C(C')).toBeNull();
  });
});
