import type { MainModule } from '@rdkit/rdkit';

/*
 * Nhận dạng chất đã dựng trong thư viện hợp chất đã tuyển, hoàn toàn offline.
 * Khoá so khớp là SMILES chuẩn của RDKit (bỏ hiđro tường minh, bỏ đồng phân lập thể), vì bản RDKit
 * rút gọn không có InChI. Hai phân tử giống nhau cho cùng khoá dù vẽ theo thứ tự nào.
 */
const OPTIONS = JSON.stringify({ doIsomericSmiles: false, doKekule: false });

export function canonicalKey(rd: MainModule, smiles: string): string | null {
  const mol = rd.get_mol(smiles);
  if (!mol) return null;
  try {
    if (!mol.is_valid()) return null;
    mol.remove_hs();
    return mol.get_smiles(OPTIONS);
  } finally {
    mol.delete();
  }
}

/** Bảng khoá chuẩn → CID, dựng một lần (khoảng 70 ms cho 171 chất). Chất trùng khoá: giữ chất đầu. */
export function buildIndex(
  rd: MainModule,
  compounds: ReadonlyArray<{ cid: number; smiles: string | null }>
): Map<string, number> {
  const index = new Map<string, number>();
  for (const c of compounds) {
    if (!c.smiles) continue;
    const key = canonicalKey(rd, c.smiles);
    if (key && !index.has(key)) index.set(key, c.cid);
  }
  return index;
}
