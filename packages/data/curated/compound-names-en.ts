/**
 * Tên tiếng Anh sửa lại cho các hợp chất mà tiêu đề PubChem không chuẩn (viết hoa toàn bộ, kèm công thức
 * trong ngoặc, thiếu hoá trị, hoặc "Dichloride/Monoxide" kiểu cũ). Khoá là công thức; chỉ đổi tên hiển thị,
 * không đụng cid hay dữ liệu khác. Quy ước: danh pháp IUPAC có số La Mã cho kim loại nhiều hoá trị.
 */
export const EN_NAME_FIXES: Record<string, string> = {
  P4O10: 'Phosphorus pentoxide',
  FeCl3: 'Iron(III) chloride',
  CrCl3: 'Chromium(III) chloride',
  Hg2Cl2: 'Mercury(I) chloride',
  SnO: 'Tin(II) oxide',
  SnO2: 'Tin(IV) oxide',
  CuO: 'Copper(II) oxide',
  Fe2O3: 'Iron(III) oxide',
  Fe3O4: 'Iron(II,III) oxide',
  PbS: 'Lead(II) sulfide',
  MnCl2: 'Manganese(II) chloride',
  NiCl2: 'Nickel(II) chloride',
  'Ni(OH)2': 'Nickel(II) hydroxide',
  NiO: 'Nickel(II) oxide',
};
