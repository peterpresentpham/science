# Đối chiếu dữ liệu (2026-11-26)

Phạm vi: bảng độ tan, dãy hoạt động, khối lượng nguyên tố siêu nặng, tên hợp chất, màu và hiện tượng của phản ứng lab. Quy tắc: chỉ sửa khi **hai nguồn độc lập cùng đồng ý**; còn lại ghi ở mục "Cần bạn xem". Mình không có SGK giấy, nên bảng tính tan theo SGK **chưa đối chiếu được từng ô**.

## Đã sửa

| Mục                             | Trước        | Sau                                                             | Căn cứ                                                                                                                                     |
| ------------------------------- | ------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Độ tan HgSO₄ (`solubility.ts`)  | `t` (tan)    | `x` (bị nước phân huỷ)                                          | Wikipedia (Mercury(II) sulfate), NOAA CAMEO, SciencemadnessWiki: trong nước thuỷ phân thành muối bazơ vàng HgSO₄·2HgO + H₂SO₄             |
| Độ tan CaS                      | `t`          | `x`                                                             | Wikipedia (Calcium sulfide), LibreTexts: thuỷ phân tạo Ca(SH)(OH), Ca(OH)₂ và H₂S. BaS giữ `t` (nguồn ghi tan, 7,7–8,9 g/100 mL ở 20–25 °C) |
| Tên tiếng Anh của 14 hợp chất   | tiêu đề PubChem thô: `TIN OXIDE (SnO)`, `Chromium chloride (crcl3)`, `Iron chloride (FeCl3)`, `Nickel Dichloride`, `Nickel Monoxide`… | Danh pháp IUPAC có số La Mã: `Tin(II) oxide`, `Chromium(III) chloride`, `Iron(III) chloride`, `Nickel(II) chloride`, `Nickel(II) oxide`… | Quy ước IUPAC; ánh xạ ở `packages/data/curated/compound-names-en.ts`, áp dụng khi build, không đổi cid hay file nguồn |

Danh sách 14 công thức đổi tên: P₄O₁₀, FeCl₃, CrCl₃, Hg₂Cl₂, SnO, SnO₂, CuO, Fe₂O₃, Fe₃O₄, PbS, MnCl₂, NiCl₂, Ni(OH)₂, NiO.

## Đã kiểm, không có chênh lệch

- **Tên tiếng Việt của hợp chất**: 41 tên có số La Mã, hoá trị đều khớp công thức (ví dụ Fe(OH)₂ sắt(II), Fe₂(SO₄)₃ sắt(III), Cu₂O đồng(I), Hg₂Cl₂ thuỷ ngân(I)). 6 chất không có tên Việt (H₂, N₂, F₂, Cl₂, Br₂, I₂) là có chủ ý: trang dùng tên nguyên tố kèm công thức.
- **Màu và hiện tượng của 46 phản ứng có kết tủa, đổi màu dung dịch hoặc khí**: khớp bảng hiện tượng thông dụng lớp 10–12. Ví dụ Cu(OH)₂ xanh lam, Fe(OH)₃ nâu đỏ, Fe(OH)₂ trắng xanh, AgBr vàng nhạt, AgI vàng, PbI₂ vàng tươi, Fe(SCN)₃ đỏ máu, NO₂ nâu đỏ, iot với hồ tinh bột xanh tím.
- **Bảng độ tan**: các hàng OH, Cl, NO₃, SO₃, CO₃, PO₄ khớp quy tắc độ tan chuẩn.

## Cần bạn xem (nguồn mâu thuẫn hoặc không kiểm được)

1. **Dãy hoạt động: Hg đứng trước Ag** (`ACTIVITY_SERIES`: … H, Cu, Hg, Ag, Pt, Au). Đây là thứ tự quen thuộc của cách nhớ tiếng Việt "Hỏi Cửa Hàng Á Phi Âu" (mình nhớ, **chưa kiểm bằng nguồn**). Nhưng thế điện cực chuẩn cho Ag trước Hg (E° Ag⁺/Ag ≈ +0,80 V, Hg²⁺/Hg ≈ +0,85 V). Mình **không đổi**, vì SGK của bạn có thể dùng thứ tự nào đó; bạn đối chiếu SGK đang dùng.
2. **Khối lượng nguyên tử các nguyên tố siêu nặng** là khối lượng của một đồng vị được chọn: Sg 269,128 (Sg-269), Bh 270,133 (Bh-270), Hs 269,1336 (Hs-269), Mt 277,154 (Mt-277). Nguồn tra được không thống nhất: Sg-269 và Bh-270 khớp Wikipedia; **Mt thì Wikipedia ghi đồng vị sống lâu nhất là Mt-278 (4,5 s)**, dữ liệu đang dùng Mt-277; Hs không tìm được nguồn xác nhận Hs-269 hay Hs-270. Mình không sửa vì giá trị này đến từ nguồn khối lượng (PubChem/Bowserinator), đổi sang đồng vị khác phải chọn quy ước. Ảnh hưởng thực tế gần như không có (không ai tính mol các chất này).
3. **Bảng độ tan còn là bản nháp** (ghi trong chú thích đầu `solubility.ts`). Các ô mình nghi nhưng chưa có nguồn: Fe₂(SiO₃)₃ và Al₂(SiO₃)₃ đang là `k` (không tan), có thể SGK ghi `x` (không tồn tại); BaS `t`, ZnS `k`. Cần đối chiếu từng ô với bảng in trong SGK bạn dùng.
4. **Tên tiếng Anh dạng viết hoa từng chữ** (`Sodium Chloride`, `Hydrochloric Acid`…) vẫn giữ kiểu PubChem ở khoảng 80 chất. Thống nhất kiểu chữ là việc thẩm mỹ, mình không đổi hàng loạt.
