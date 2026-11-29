# Nội dung và dữ liệu

## Nguyên tắc

Người đọc chính là người **tò mò**, không chỉ học sinh. Kiến thức học thuật vẫn đủ, nhưng xếp sau.

1. **Đời sống trước, học thuật sau.** Phần học thuật nằm trong mục thu gọn (Góc học hoá).
2. **Mỗi thứ có một câu móc câu**: cụ thể, bất ngờ, đúng sự thật ("Kim loại tan chảy trong lòng bàn tay bạn").
3. **Con số phải có thứ để so** ("nặng gấp 7,9 lần nước", "nóng hơn dung nham"); tính tự động khi được
   (`@science/chem/human-scale`).
4. **Câu hỏi trước, câu trả lời sau**; câu trả lời 2–3 câu.
5. **Nhiều cửa vào**: lăng kính, tìm theo công dụng ("muoi", "dien thoai"), thẻ "Bạn có biết?".
6. **Sức khoẻ:** nội dung y sinh chỉ giải thích cơ chế, không hướng dẫn chẩn đoán, điều trị hay liều dùng; trang
   có dòng "không thay thế lời khuyên y tế". Tránh ẩn dụ "quân đội" đơn thuần (gây hiểu lầm), dùng "nhận diện
   ta/lạ" và "trí nhớ".
7. **Tương tác có hướng dẫn**: đoán trước → làm → giải thích (như bước dự đoán ở lab). Tự do khám phá đơn thuần
   kém hiệu quả hơn.

## Văn phong

- Xưng "bạn"; câu ngắn, mỗi câu một ý. Thuật ngữ bắt buộc dùng thì giải thích ngay trong câu.
- Tiếng Việt viết tự nhiên, không dịch máy. Mọi nội dung có cả vi và en.
- Không ghi giá hay số liệu thay đổi theo thời gian; có thì kèm năm.
- Mỗi điều thú vị kèm URL nguồn.

## Quy trình

1. Soạn theo lô (khoảng 10 mục), từ nguồn mở: Wikipedia vi/en, RSC, PubChem, USGS, PDG.
2. Người duyệt kiểm từng fact với nguồn, sửa văn phong, rồi commit.
3. Build tự kiểm: schema (`packages/data/src/story.ts` và các schema học liệu), có nguồn, độ dài, slug hợp lệ.
   `REQUIRED_STORIES` trong test giữ danh sách bắt buộc để không ai lỡ xoá nội dung đã có.

## Nguồn dữ liệu và giấy phép

| Dữ liệu                              | Nguồn                                         | Giấy phép, ghi chú                                     |
| ------------------------------------ | --------------------------------------------- | ------------------------------------------------------ |
| Thuộc tính nguyên tố                 | PubChem Periodic Table                        | public domain                                          |
| Lớp vỏ, mô tả, toạ độ, URL ảnh       | Bowserinator/Periodic-Table-JSON              | CC BY-SA 3.0, nên `packages/data/dist` cũng CC BY-SA   |
| Hợp chất (SDF)                       | PubChem PUG-REST                              | snapshot lúc build, gọi trực tiếp cho chất ngoài thư viện |
| Phổ vạch                             | NIST Atomic Spectra Database                  | tiền xử lý: nguyên tử trung hoà, 380–750 nm            |
| Đồng vị                              | IAEA LiveChart of Nuclides                    | 3 353 hạt nhân                                         |
| Ảnh nguyên tố, thư viện ảnh          | images-of-elements.com, Wikimedia Commons     | CC BY / CC BY-SA từng ảnh; ghi công ở `/credits`. Không dùng ảnh của Theodore Gray |
| Hạt cơ bản                           | Particle Data Group 2024, KATRIN 2025         | CC BY 4.0                                              |
| Tế bào và cơ chế miễn dịch           | OpenStax Anatomy & Physiology 2e (ch. 18, 21), NIAID, Wikipedia | OpenStax CC BY 4.0 (chưa kiểm lại); viết lại, không chép |
| Cấu trúc protein                     | RCSB PDB (1HZH, Saphire et al. 2001)          | CC0; rút gọn còn khung xương và chuỗi đường           |
| R0, nhóm máu                         | Wikipedia (Basic reproduction number, Blood type), Guerra et al. 2017, OpenStax 18.6 | R0 là giá trị điển hình, kèm khoảng |
| Sao, chòm sao                        | d3-celestial (Hipparcos, IAU), commit 7e720a3 | BSD-3-Clause; đổi sang toạ độ hoàng đạo J2000, chỉ giữ dải hoàng đạo và vùng cực |
| Vị trí Mặt Trời, Mặt Trăng, hành tinh | Meeus (Astronomical Algorithms), JPL approximate positions | công thức; JPL public domain; độ chính xác vài phút góc (Mặt Trăng ~0,3°) |
| Vaccine                              | HHS (vaccines.gov) "Vaccine Types", WHO, Amanna et al. 2007 (NEJM) | chỉ cơ chế, không lịch tiêm |
| Sắc tố lá, màu cấu trúc              | HyperPhysics, Bristol (Molecule of the Month; Jacobs et al. 2016), Science News | vị trí đỉnh hấp thụ theo tài liệu; độ rộng đỉnh là ước lượng |
| Cây cảnh (chăm sóc)                  | Wikipedia, Missouri Botanical Garden, RHS     | tự tuyển, viết lại                                     |
| Câu chuyện, học liệu, phản ứng lab   | tự biên soạn (AI soạn nháp)                   | cần duyệt                                              |

Mạng tinh thể không lấy từ COD mà dựng từ kiểu mạng + hằng số mạng (`@science/chem/crystal`); Bo, Mn, Hg là dạng
gần đúng, có ghi trên nhãn.

## Cần duyệt

- **Nội dung AI soạn nháp, chưa duyệt**: 118 câu chuyện nguyên tố (`packages/data/stories/`), 6 bài học, 221 câu
  quiz, 6 bộ thẻ, lịch sử 30 nguyên tố, 58 mốc dòng thời gian, 50 phản ứng lab. Nguồn chủ yếu là Wikipedia tiếng
  Anh, chưa mở lại từng link.
- **Hệ miễn dịch** (AI soạn nháp): dữ liệu 13 tế bào (`packages/bio/src/cells.ts`), lời dẫn 8 mốc và 3 câu hỏi
  (`biology.journey` trong messages). Số cần kiểm kỹ: tỉ lệ bạch cầu, kích thước, "100 tỉ bạch cầu trung tính mỗi
  ngày", "hàng trăm đến hàng nghìn kháng thể mỗi giây", tần suất tế bào T khớp (một trên hàng chục nghìn đến một
  triệu). Cây biệt hoá (`lineage.ts`) rút gọn: tế bào tua xếp vào dòng tuỷ, dưỡng bào và tế bào tua ghi "chín trong
  mô". Trang trí nhớ: mô hình `memory.ts` chỉ đúng hình dạng (lần 2 nhanh và cao gấp nhiều lần, IgM trước IgG), số
  ngày ốm và mức nền kháng thể (chu kỳ bán rã 5 năm) là tự chọn; ví dụ cho từng loại vaccine cần đối chiếu (nhất là
  cúm "phần lớn là bất hoạt", ho gà xếp vào tiểu đơn vị). Trang kháng thể (`antibody.ts`, `biology.antibody`):
  ranh giới các vùng trong 1HZH (VH 1–113, CH1 114–225, bản lề 226–243, CH2 244–360; VL 1–107) dò theo trình tự
  "ASTKGP", "EPKSC", "APELLGG", "GQPREP", "RTVAAP"; số đoạn gen V/D/J, tỉ lệ và bán huỷ từng lớp kháng thể, "IgA
  nhiều hơn mọi lớp cộng lại", "10¹¹ kháng thể khả dĩ", tốc độ phân chia tế bào B là giá trị điển hình cần đối
  chiếu. Miễn dịch cộng đồng (`herd.ts`): R0 cúm 1,3 (1,2–1,4), COVID-19 chủng 2020 2,9 (2,4–3,4), bại liệt 6
  (5–7), sởi 15 (12–18); mô hình giả định vaccine hiệu quả 100%. Nhóm máu (`blood.ts`, `biology.blood`): "Rh âm
  ở người Việt dưới 0,1%", giải thích kháng thể chống A/B do vi khuẩn đường ruột ("có lẽ"). Trục trặc (`disorders.ts`,
  `biology.disorders`): đường CD4 là minh hoạ (1000 → 550 → 800, giảm 68/năm, dưới 200 ở khoảng năm 9,4; có
  thuốc hồi về 750 với hằng số 2,5 năm), "hơn 80 bệnh tự miễn", "mỗi tương bào hàng nghìn kháng thể mỗi giây".
  Hiểu lầm (`myths.ts`): 12 câu kèm nguồn, nhất là "vitamin C rút ngắn cảm khoảng 8%", "kháng thể sau 75 năm",
  "lịch tiêm chỉ vài trăm kháng nguyên". Bản đồ cơ quan (`organs.ts`, `biology.organs`): "hàng trăm tỉ tế bào máu
  mỗi ngày", "vài gam IgA mỗi ngày", "chỉ vài phần trăm tế bào T non qua sàng lọc", da 1,5–2 m². Quiz miễn dịch
  (`curated/quiz/immunity.ts`, xếp lớp 11) và 16 mốc miễn dịch học (`curated/timeline.ts`). Nên có người chuyên
  môn y sinh duyệt trước khi công khai.
- **Thiên văn** (AI soạn nháp, `astronomy` trong messages): ranh giới chòm trên hoàng đạo tính từ đa giác IAU của
  d3-celestial (lệch vài phần mười độ so với bảng công bố vì đa giác thưa điểm); ngày Mặt Trời vào mỗi chòm có
  thể lệch một ngày. Cần kiểm: Hipparchus so Spica với số đo 150 năm trước và lệch khoảng 2°; xuân phân sang Song
  Ngư khoảng năm 68 TCN, sang Bảo Bình khoảng năm 2600; Thuban làm sao Bắc Cực khoảng 2600 TCN; ayanamsa Lahiri
  23,85° năm 2000; NASA đính chính năm 2016 về Xà Phu. Trang chiêm tinh: đã đối chiếu với Wikipedia số nhà
  chiêm tinh trong Carlson (28), Forer (39 sinh viên, 4,30/5, ghép từ sách tử vi), hiệu ứng Sao Hoả (22% so với
  17%, CFEPP hơn 1.000 vận động viên, 3% khai lệch giờ). Chưa đối chiếu: Dean & Kelly (hơn 2.000 người sinh ở
  London tháng 3/1958), Hartmann 2006 (hơn 15.000 người), Mayo/White/Eysenck 1978 (khoảng 2.000 người) và kết quả
  tự quy gán, Boland 2015 (1,7 triệu bệnh nhân, 55 bệnh), Willer 2005 và Staples 2010 (tháng sinh và đa xơ cứng).
  Câu 5 của Forer được lược bớt.
- **Cây cảnh và màu lá** (AI soạn nháp): 12 cây (`packages/bio/src/plants.ts`), năm cơ chế và 3 câu hỏi
  (`plants.leaf` trong messages). Cần kiểm: lưỡi hổ 'Laurentii' giâm lá mất viền vàng (thể khảm); sen đá lau phấn
  thì không mọc lại; quyển bá lam do lớp mỏng trong thành tế bào (chưa có nguồn gốc nghiên cứu, mới có Wikipedia);
  nhu cầu chăm sóc từng cây. Mô hình màu (`pigments.ts`): độ rộng đỉnh, lượng sắc tố từng cây là ước lượng để màu
  giống thật, không phải số đo.
- **Bảng tính tan** (`apps/web/src/lib/solubility.ts`) là bản nháp, chưa đối chiếu từng ô với SGK. Ô đáng nghi:
  Fe₂(SiO₃)₃, Al₂(SiO₃)₃ (đang "không tan", SGK có thể ghi "không tồn tại"), BaS, ZnS. Đã sửa HgSO₄ và CaS thành
  "bị nước phân huỷ".
- **Dãy hoạt động**: Hg đang đứng trước Ag theo cách nhớ quen thuộc, nhưng thế điện cực chuẩn cho Ag (+0,80 V)
  trước Hg (+0,85 V). Đối chiếu với SGK đang dùng.
- **Số khối đại diện** (`representativeMassNumber` trong `nuclear.ts`, bảng 118 số tự soạn) và bộ 72 phương trình
  mẫu (`equation/samples.ts`) cần rà lại.
- **Khối lượng nguyên tố siêu nặng** lấy theo một đồng vị; Mt dùng Mt-277 trong khi Wikipedia ghi đồng vị sống lâu
  nhất là Mt-278. Ảnh hưởng thực tế gần như không có.
- Khoảng 80 tên hợp chất tiếng Anh còn viết hoa từng chữ kiểu PubChem (`Sodium Chloride`); việc thẩm mỹ.
- Một số "ảnh" nguyên tố là hình minh hoạ chứ không phải mẫu thật (At, Fr, Md, No, Lr, Rn); 16 nguyên tố không có
  ảnh (Cm, Rf, Db → Og).
