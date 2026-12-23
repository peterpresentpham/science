# Tính năng

Mọi đường dẫn đứng sau `/vi` hoặc `/en`. Cột "Lưu trên URL" là tham số để chia sẻ đúng trạng thái đang xem.

## Hoá học

| Trang                       | Có gì                                                                                                                                | Lưu trên URL                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `/chemistry`                | Bảng tuần hoàn: tô màu theo nhiều thuộc tính, bảng 32 cột, bảng 3D, lọc theo chủ đề đời sống, "Bạn có biết?"                         | `color`, `t`, `y`, `layout`, `d`, `h`, `lens` |
| `/chemistry/element/<ký hiệu>` | 118 nguyên tố: công dụng, điều thú vị, ảnh, lịch sử; phần học thuật (nguyên tử 3D, đồng vị, phổ vạch…) thu gọn trong "Góc học hoá" |                                           |
| `/chemistry/compare`        | So sánh tối đa 3 nguyên tố (3 là số màu người mù màu còn phân biệt được khi chồng lên nhau)                                          | `z`                                       |
| `/chemistry/compound`       | 171 hợp chất: mô hình 3D, đo khoảng cách và góc, hình học phân tử, mạng tinh thể; 14 chất có ảnh thật                                |                                           |
| `/chemistry/compound/view`  | Chất bất kỳ tra từ PubChem                                                                                                           | `cid`, `q`                                |
| `/chemistry/tools/…`        | Khối lượng mol (`f`), cân bằng phương trình (`eq`), bảng tính tan, dãy hoạt động, đồ thị xu hướng                                    | `f`, `eq`                                 |
| `/chemistry/lab`            | 60 phản ứng: đoán trước, xem hoạt cảnh, đọc giải thích                                                                               | `r`                                       |
| `/chemistry/builder`        | Vẽ phân tử 2D, kiểm hoá trị, nhận dạng trong 171 chất, xuất SVG và PNG                                                               |                                           |

## Vật lý

| Trang                     | Có gì                                                                                                       | Lưu trên URL |
| ------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------ |
| `/physics/particles`      | Bảng Mô hình Chuẩn và thang khối lượng                                                                      |              |
| `/physics/particle/<hạt>` | 17 hạt: khối lượng, điện tích, spin, lực chịu tác dụng, thời gian sống                                      |              |
| `/physics/quantum`        | Hạt qua hai khe, electron trong hộp, xuyên hầm                                                              |              |
| `/physics/hadrons`        | Ghép tối đa 3 quark thành hadron; nhận ra 8 hadron                                                          | `quarks`     |
| `/physics/higgs`          | Biểu đồ khối lượng của 278 sự kiện thật từ CMS. Không có phần nền dự đoán nên không tính độ tin cậy          |              |

## Sinh học

### Hệ miễn dịch

| Trang                            | Có gì                                                                                         | Lưu trên URL             |
| -------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------ |
| `/biology/immunity`              | Hành trình một vết xước qua 8 mốc, hai lớp phòng thủ, bản đồ 7 cơ quan                        | `organ`                  |
| `/biology/immunity/cells`        | Cây biệt hoá và thẻ của 13 tế bào                                                             | `cell`                   |
| `/biology/immunity/memory`       | So sánh lần gặp mầm bệnh thứ nhất và thứ hai; sáu loại vaccine                                |                          |
| `/biology/immunity/antibodies`   | Kháng thể 3D từ cấu trúc thật, chọn lọc dòng, ghép gen V(D)J, năm lớp kháng thể               |                          |
| `/biology/immunity/herd`         | Mô phỏng lây lan trong 400 người theo R0 và tỉ lệ tiêm. Cùng tham số cho cùng kết quả         | `r0`, `v`, `seed`        |
| `/biology/immunity/blood-types`  | Trộn máu của 8 nhóm, bảng tương hợp                                                           | `donor`, `recipient`     |
| `/biology/immunity/disorders`    | Dị ứng, tự miễn, suy giảm miễn dịch, phản ứng quá tay; diễn biến HIV khi có và không có thuốc | `target`, `level`, `art` |
| `/biology/immunity/myths`        | 12 câu hiểu lầm hay sự thật                                                                   |                          |

Các đường cong miễn dịch là minh hoạ định tính, không phải số đo.

### Cây

| Trang                            | Có gì                                                                                          | Lưu trên URL                                                     |
| -------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `/biology/plants`                | 30 cây cảnh kèm ảnh và cách chăm, lọc theo ánh sáng, cách tưới, loại bình                      | `light`, `dryness`, `terrarium`                                  |
| `/biology/plants/leaf-colors`    | Đổi lượng sắc tố để xem màu lá và phổ ánh sáng đổi theo                                        | `plant`                                                          |
| `/biology/plants/photosynthesis` | Lượng CO₂ lá lấy vào theo ánh sáng, CO₂, nhiệt độ. Không tính khí khổng đóng mở, cây C4, CAM   | `light`, `co2`, `temp`, `color`, `leaf`                          |
| `/biology/plants/care`           | Chọn trong 17 dấu hiệu để tìm tối đa 3 nguyên nhân; 10 câu hiểu lầm                            | `clues`                                                          |
| `/biology/plants/terrarium`      | Mô phỏng bình kín trong 7 ngày; ghép tối đa 5 cây vào một bình. Không tính cây lớn lên         | `lid`, `light`, `leafCm2`, `waterMl`, `jar`, `plants`            |

## Thiên văn

| Trang                               | Có gì                                                                                                                                                   | Lưu trên URL      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `/astronomy/solar-system`           | Mô hình 3D: Mặt Trời, 8 hành tinh, Sao Diêm Vương, 9 vệ tinh ở vị trí thật theo ngày (1800–2050); đổi tốc độ thời gian, tỉ lệ thật                       | `body`, `scale`   |
| `/astronomy/milky-way`              | Mô hình 3D: 33 điểm nổi bật, bay tới từng điểm, 20 điểm có ảnh, góc nhìn từ Trái Đất. Thiên hà không tự quay                                            | `object`          |
| `/astronomy/eclipses`               | Mô hình 3D mọi kỳ nhật thực, nguyệt thực 1900–2100: nón bóng, quỹ đạo nghiêng, tỉ lệ thật, chạy lịch tới kỳ sau; ô nhìn từ nơi đang đứng; biểu đồ các kỳ trong năm        | `eclipse`, `site` |
| `/astronomy/zodiac`                 | Mặt Trời đi qua các chòm sao trong năm; vì sao chia thành 12                                                                                            | `d`               |
| `/astronomy/zodiac/sky-today`       | Tuế sai từ 3000 TCN tới năm 15000; tra ngày sinh theo tử vi phương Tây, Ấn Độ và chòm sao thật                                                          | `year`, `date`    |
| `/astronomy/zodiac/history`         | Lịch sử 12 cung qua 18 ảnh hiện vật, thẻ 12 cung, các hệ khác như 28 tú và 12 con giáp                                                                  |                   |
| `/astronomy/zodiac/astrology-tests` | Các nghiên cứu kiểm tra chiêm tinh; tự thử đoán mò, lực hút của bác sĩ và Sao Hoả, thí nghiệm Forer                                                     |                   |

## Dùng chung

- `/learn`: thẻ ôn tập, quiz 282 câu theo 14 chủ đề, chuỗi ngày học, 12 huy hiệu. Tiến độ lưu trên máy, xuất và nhập được bằng file.
- `/lessons`: 10 bài, gồm 6 Hoá học lớp 10, 3 Sinh học, 1 Vật lý.
- `/timeline`: 78 mốc lịch sử khoa học (42 Hoá học, 21 Sinh học, 9 Thiên văn, 6 Vật lý) và năm phát hiện các nguyên tố.
- `/credits`, `/privacy`, `/offline`; tìm nhanh ⌘K; giao diện sáng và tối.

## Hạn chế đã biết

- Test ngày xung đối Sao Hoả (`packages/astro/test/astro.test.ts`) đang hỏng vì công thức trong chính test đó sai, nên `pnpm test` và
  `pnpm check` không qua hết.
- Ba trang Hệ Mặt Trời, Dải Ngân Hà và nhật thực chưa có test e2e.
- Lighthouse, offline và WebKit chưa được kiểm lại từ khi có mảng Vật lý và giao diện mới. Lần đo trước, bản mobile của trang nguyên tố,
  hợp chất và dựng phân tử đạt 85–87 điểm.
- Chưa thử trên điện thoại thật và Safari thật.
- Dựng phân tử: khuôn vòng thơm mới có benzen; vòng khác phải nhập SMILES.
- Trang lượng tử và Higgs chưa lưu lựa chọn trên URL.

## Chờ quyết định

- Tên site chính thức (đang là "Khoa học" / "Science") và giấy phép mã nguồn.
- Nơi deploy và CI/CD.
- Ai duyệt nội dung: xem [danh sách cần duyệt](./noi-dung.md#cần-duyệt).

## Ý tưởng chưa làm

- Vật lý: nối electron trong hộp với phổ vạch và orbital hydro; phân rã beta ở mức quark; muon và giãn nở thời gian; ảnh chia sẻ cho
  trang hạt.
- Thiên văn: thêm hành tinh lùn, sao chổi, vệ tinh nhỏ.

## Ngoài phạm vi

Tài khoản, đồng bộ giữa thiết bị, lớp học, bảng xếp hạng chung, trợ lý AI: đều cần server.
