# Nội dung

## Nguyên tắc

Viết cho người **tò mò**, không chỉ cho học sinh.

1. **Đời sống trước, học thuật sau.** Phần học thuật để trong mục thu gọn.
2. **Mở đầu bằng một điều cụ thể, bất ngờ và đúng**: "Kim loại tan chảy trong lòng bàn tay bạn".
3. **Con số phải có thứ để so**: "nặng gấp 7,9 lần nước".
4. **Tương tác theo ba bước**: đoán trước, làm thử, rồi mới giải thích. Câu trả lời dài 2–3 câu.
5. **Nói rõ chỗ nào thật, chỗ nào minh hoạ**, ngay trên trang.
6. **Sức khoẻ**: chỉ giải thích cơ chế; không hướng dẫn chẩn đoán, điều trị hay liều dùng; có dòng "không thay thế lời khuyên y tế".
   Tránh chỉ dùng ẩn dụ "quân đội" cho hệ miễn dịch.

## Văn phong

- Xưng "bạn". Câu ngắn, mỗi câu một ý. Gặp thuật ngữ thì giải thích ngay trong câu.
- Tiếng Việt tự nhiên, không dịch từng chữ. Mọi nội dung có cả tiếng Việt và tiếng Anh.
- Tránh giá cả và số liệu hay đổi; buộc phải dùng thì ghi năm.
- Điều thú vị phải kèm nguồn.

## Quy trình

1. Soạn theo lô khoảng 10 mục, từ nguồn mở (Wikipedia, RSC, PubChem, USGS, PDG…).
2. Người duyệt đối chiếu từng dữ kiện với nguồn và sửa văn phong.
3. Build tự kiểm schema, nguồn và độ dài.

## Nguồn và giấy phép

Ghi công cho người đọc nằm ở trang `/credits` và dưới từng ảnh. Giấy phép của từng ảnh nằm trong `packages/photos/data/`.

| Dữ liệu                                | Nguồn                                               | Giấy phép                                         |
| -------------------------------------- | --------------------------------------------------- | ------------------------------------------------- |
| Thuộc tính nguyên tố, hợp chất         | PubChem                                             | Public domain                                     |
| Lớp vỏ, mô tả nguyên tố                | Bowserinator/Periodic-Table-JSON                    | CC BY-SA 3.0, nên `packages/data/dist` cũng theo CC BY-SA |
| Ảnh nguyên tố                          | images-of-elements.com, Wikimedia Commons           | Theo từng ảnh. Không dùng ảnh của Theodore Gray   |
| Phổ vạch                               | NIST Atomic Spectra Database                        | Public domain                                     |
| Đồng vị (3.353 hạt nhân)               | IAEA LiveChart of Nuclides                          | Số liệu                                           |
| Hạt cơ bản                             | Particle Data Group 2024; KATRIN 2025               | CC BY 4.0                                         |
| 278 sự kiện bốn lepton                 | CMS, CERN Open Data 5200                            | CC0                                               |
| Miễn dịch, nhóm máu, R0                | OpenStax Anatomy & Physiology 2e, NIAID, Wikipedia  | OpenStax CC BY 4.0; viết lại, không chép          |
| Vaccine                                | HHS, WHO, Amanna 2007                               | Viết lại; chỉ cơ chế, không có lịch tiêm          |
| Cấu trúc kháng thể                     | RCSB PDB 1HZH                                       | CC0                                               |
| Sắc tố và màu lá                       | HyperPhysics, Đại học Bristol, Jacobs 2016          | Số liệu; độ rộng đỉnh hấp thụ là ước lượng        |
| Chăm cây                               | Wikipedia, Missouri Botanical Garden, RHS           | Viết lại                                          |
| Sao, chòm sao                          | d3-celestial (Hipparcos, IAU)                       | BSD-3-Clause                                      |
| Vị trí Mặt Trời, Mặt Trăng, hành tinh  | Công thức của Meeus; phần tử quỹ đạo của JPL        | Công thức; public domain                          |
| Số đo và trục quay thiên thể           | NASA Planetary Fact Sheet, IAU WGCCRE 2015          | Public domain; số liệu                            |
| Bản đồ bề mặt thiên thể                | Solar System Scope                                  | CC BY 4.0                                         |
| Bản đồ vệ tinh, Sao Diêm Vương         | NASA 3D Resources                                   | Không bản quyền                                   |
| Hình Dải Ngân Hà                       | NASA/JPL-Caltech/ESO/R. Hurt                        | CC BY 4.0                                         |
| Sao gần Mặt Trời                       | HYG Database v4.1                                   | CC BY-SA 4.0, nên `near-stars.json` cũng vậy      |
| Cụm sao cầu                            | Harris 1996, bản 2010                               | Số liệu                                           |
| 121 ảnh thật của các mảng              | Wikimedia Commons, iNaturalist                      | Public domain, CC0, CC BY hoặc CC BY-SA           |

### Quy tắc chọn ảnh

- Chỉ dùng ảnh chụp hoặc bản quét thật. Hình minh hoạ thì phải ghi rõ. Bỏ ảnh nghi do AI tạo.
- Giấy phép phải có bằng chứng ở trang gốc; bỏ ảnh chỉ có GFDL.
- Đã loại, đừng dùng lại: `MulApin-BritishMuseum.jpg` (giấy phép không có bằng chứng), `Echeveria chihuahuaensis rosette.png` (nghi do
  AI tạo), `Blood-monocyte.jpg` (không chắc đúng tế bào).
- Còn thiếu ảnh đạt yêu cầu: tế bào tua, tương bào, tế bào nhớ, và 16 nguyên tố (Cm, Rf, Db tới Og). Sáu nguyên tố At, Fr, Md, No, Lr, Rn
  đang dùng hình minh hoạ.

## Cần duyệt

**Toàn bộ nội dung chữ do AI soạn nháp và chưa có người chuyên môn duyệt.** Nguồn chủ yếu là Wikipedia tiếng Anh. Bảng dưới là những chỗ
dễ sai nhất, nên kiểm trước. Phần y sinh cần duyệt trước khi công khai.

### Hoá học

| Mục                                          | Cần kiểm                                                                                              |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Học liệu (`packages/data/`)                  | 118 câu chuyện, 10 bài học, 282 câu quiz, 6 bộ thẻ, lịch sử 30 nguyên tố, 78 mốc thời gian, 60 phản ứng |
| Bảng tính tan (`lib/solubility.ts`)          | Đối chiếu với SGK, nhất là Fe₂(SiO₃)₃, Al₂(SiO₃)₃, BaS, ZnS                                           |
| Dãy hoạt động                                | Hg đang đứng trước Ag theo cách nhớ quen thuộc; thế điện cực chuẩn cho thứ tự ngược lại               |
| Số khối đại diện (`nuclear.ts`)              | Bảng 118 số tự soạn; khối lượng Mt lấy theo Mt-277, Wikipedia ghi đồng vị bền nhất là Mt-278          |
| 72 phương trình mẫu (`equation/samples.ts`)  | Rà lại                                                                                                |
| Mạng tinh thể                                | Dựng từ kiểu mạng và hằng số mạng; Bo, Mn, Hg chỉ gần đúng (có ghi trên nhãn)                         |
| Tên hợp chất tiếng Anh                       | Khoảng 80 tên còn viết hoa từng chữ                                                                   |

### Vật lý

| Mục              | Cần kiểm                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------- |
| Lượng tử, hadron | Lời giải thích về việc ghi lại đường đi ở hai khe, và nguồn gốc khối lượng proton                    |
| Higgs            | Khối lượng đã tính lại và khớp dữ liệu gốc. Bộ dữ liệu chọn cho giáo dục, không dùng để kết luận khám phá |

### Miễn dịch

| Mục                              | Cần kiểm                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Tế bào (`cells.ts`, `lineage.ts`) | Tỉ lệ và kích thước bạch cầu, "100 tỉ bạch cầu trung tính mỗi ngày", tốc độ tiết kháng thể, tần suất tế bào T khớp; cây biệt hoá đã rút gọn |
| Trí nhớ (`memory.ts`)            | Chỉ đúng hình dạng đường cong; số ngày ốm và chu kỳ bán rã 5 năm là tự chọn. Ví dụ vaccine cúm và ho gà       |
| Kháng thể (`antibody.ts`)        | Ranh giới các vùng trong 1HZH, số đoạn gen V/D/J, tỉ lệ và bán huỷ từng lớp, "10¹¹ kháng thể khả dĩ"          |
| Lây lan (`herd.ts`)              | R0: cúm 1,3; COVID-19 chủng 2020 2,9; bại liệt 6; sởi 15. Mô hình coi vaccine hiệu quả 100%                   |
| Nhóm máu (`blood.ts`)            | "Rh âm ở người Việt dưới 0,1%"; kháng thể chống A/B do vi khuẩn đường ruột                                    |
| Trục trặc (`disorders.ts`)       | Đường CD4 chỉ là minh hoạ; "hơn 80 bệnh tự miễn"                                                              |
| Hiểu lầm (`myths.ts`)            | "Vitamin C rút ngắn cảm khoảng 8%", "kháng thể sau 75 năm", "lịch tiêm chỉ vài trăm kháng nguyên"             |
| Cơ quan (`organs.ts`)            | Số tế bào máu mỗi ngày, lượng IgA mỗi ngày, tỉ lệ tế bào T qua sàng lọc, diện tích da                         |

### Cây

| Mục                                  | Cần kiểm                                                                                                         |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| 30 cây (`plants.ts`)                 | Đất, nhiệt độ, cách tưới mới ở mức chung; loài trong ảnh lấy theo người đăng                                     |
| Màu lá (`pigments.ts`)               | Lượng sắc tố là ước lượng. Cơ chế quyển bá lam, mảng bạc của trường sinh dưa hấu; giâm lưỡi hổ 'Laurentii' mất viền |
| Quang hợp (`photosynthesis.ts`)      | Hằng số chưa đối chiếu với toàn văn ba bài báo; bốn thẻ "Ít người để ý"                                          |
| Bác sĩ cây (`plant-doctor.ts`)       | Điểm số là ước lượng, không phải xác suất; sáu trong mười câu hiểu lầm mới có nguồn Wikipedia                    |
| Bình cây (`terrarium.ts`)            | Tốc độ trao đổi khí, bay hơi, nóng lên là ước lượng; lịch sử thùng Ward                                          |

### Thiên văn

| Mục                                        | Cần kiểm                                                                                                         |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Hệ Mặt Trời                                | Nhiệt độ Sao Thuỷ và Sao Kim, độ dày vành Sao Thổ, tuổi bề mặt Callisto, lượng nước của Europa                   |
| Dải Ngân Hà (`galaxy.ts`)                  | Tên tiếng Việt của các nhánh xoắn, chiều dài thanh trung tâm, bề ngang tinh vân, tuổi Cụm sao Đôi, khoảng cách Betelgeuse, chuyện xem sao Tua Rua để cấy |
| Nhật thực, nguyệt thực (`eclipse.ts`)      | Bảy kỳ và tổng số nhật thực thế kỷ 21 đã khớp NASA. Còn: cảnh báo an toàn mắt, kỳ 2070 ở Việt Nam (trang tự tính), khi nào hết nhật thực toàn phần |
| Bầu trời và tuế sai                        | Ngày vào mỗi chòm có thể lệch một ngày. Hipparchus và Spica, năm điểm xuân phân sang Song Ngư và Bảo Bình, Thuban, ayanamsa Lahiri |
| Lịch sử 12 cung                            | Nghĩa các tên Sumer (`GU.LA`, `KUN.MEŠ`, `PA.BIL.SAG`), niên đại hiện vật, bối cảnh bản luận giải của Kepler, giả thuyết Mão và mèo |
| Chiêm tinh                                 | Còn: Hartmann 2006, tự quy gán, hiệu ứng tuổi tương đối. Đã đối chiếu: Dean & Kelly với toàn văn; Boland, Willer, Staples, Mayo với tóm tắt gốc; Carlson, Forer, hiệu ứng Sao Hoả với Wikipedia |

Hai điều nguồn không xác nhận nên đừng viết như sự thật: kudurru vẽ chòm sao, và ý nghĩa của hình tròn trên bảng đất sét O 176.
