# Tính năng và việc còn mở

Trạng thái ngày 2026-11-29. Lượt kiểm tra đầy đủ gần nhất (`pnpm check`, offline, Lighthouse, WebKit) là
2026-11-26, **trước** khi tách mảng vật lý và đổi giao diện HUD; các thay đổi sau đó mới qua lint, typecheck, build.

## Hoá học

- **Bảng tuần hoàn** (`/chemistry/`): tô màu theo loại, khối, trạng thái ở nhiệt độ chọn, năm phát hiện, 7 thuộc
  tính số; bảng 32 cột; bảng 3D "thành phố" (three.js); danh sách trên mobile; lăng kính (cơ thể, điện thoại, quý
  và đắt, phóng xạ, lỏng, chỉ có trong phòng thí nghiệm, trong bếp); thẻ "Bạn có biết?"; so sánh tối đa 3 nguyên tố
  (radar + bảng). Chỉ 3 vì chỉ 3 màu phân loại đầu phân biệt được với người mù màu khi chồng lên nhau.
- **Trang nguyên tố** (118): theo thứ tự đời sống trước, học thuật sau: hero (câu móc câu, nhãn đời thường) →
  công dụng → điều thú vị → thư viện ảnh → lịch sử → "Nói cho dễ hình dung" → an toàn → **Góc học hoá** (thu gọn):
  cấu tạo nguyên tử 3D, ion, cấu trúc và hợp chất, đồng vị (bảng, mô phỏng phân rã, bản đồ hạt nhân), ánh sáng
  (phổ vạch NIST, thử màu ngọn lửa).
- **Hợp chất** (171 chất tuyển + chất bất kỳ qua PubChem): trình xem 3D (3Dmol), đo khoảng cách/góc, VSEPR, mạng
  tinh thể cho hợp chất ion, mô hình ion có quầng điện tích; 14 chất có ảnh thật kèm ghi công.
- **Công cụ**: khối lượng mol (parser có vị trí lỗi, hiđrat, điện tích), cân bằng phương trình (đại số + thăng bằng
  electron, tính theo phương trình), bảng tính tan, dãy hoạt động, đồ thị xu hướng.
- **Phòng thí nghiệm ảo**: 60 phản ứng, nút sao chép link (`?r=`), bước dự đoán rồi chấm, hoạt cảnh SVG (nhỏ giọt, rót, kết tủa, khí, lửa,
  nhiệt), phương trình ion rút gọn.
- **Dựng phân tử 2D** (RDKit): điện tích, khuôn vòng (benzen, xiclohexan, xiclopentan), nhóm chức, xuất SVG/PNG, kiểm hoá trị, SMILES, công thức, nhận dạng offline trong 171 chất.

## Vật lý

- Tổng quan (`/physics/`), bảng Mô hình Chuẩn 17 hạt + thang khối lượng, trang từng hạt (5 hạt có ảnh thí nghiệm thật; khối lượng có sai số,
  điện tích, spin, lực chịu tác dụng, thời gian sống, hadron chứa hạt đó). Dữ liệu PDG 2024; giới hạn khối lượng
  neutrino theo KATRIN 2025.
- **Thế giới lượng tử** (`/physics/quantum/`): khe Young từng hạt (hai khe, một khe, hai khe có ghi đường đi; bắn
  1/100/1.000 hạt, tối đa 5.000; biểu đồ so với đường lý thuyết), electron trong hộp (5 mức, xác suất, bước sóng khi
  xuống mức), xuyên hầm (đồ thị thang log theo độ dày rào). Lựa chọn chưa lưu trên URL.
- **Dựng hadron** (`/physics/hadrons/`): ghép tối đa 3 quark/phản quark (không có top), kiểm điều kiện không màu, tính
  điện tích, tìm trong 8 hadron của `@science/physics` (`?quarks=`). Chưa có hadron 4 hay 5 quark.
- **Đi tìm Higgs** (`/physics/higgs/`): biểu đồ khối lượng của 278 sự kiện bốn lepton thật (CMS 2011–2012), lọc năm
  và loại lepton, đổi độ rộng cột, vạch √N, hiện khối lượng Z và Higgs. Không có phần nền dự đoán nên không tính độ
  tin cậy. Lựa chọn chưa lưu trên URL.
- Quiz 20 câu, một bài học, 6 mốc trên dòng thời gian (loại "Vật lý hiện đại").

## Sinh học

- Tổng quan (`/biology/`): chủ đề Hệ miễn dịch, hai lớp phòng thủ, thang kích thước (tế bào, vi khuẩn, virus).
- **Hệ miễn dịch** (`/biology/immunity/`):
  - **Hành trình một vết xước**: 8 mốc từ giây 0 tới nhiều năm sau; thanh thời gian kéo được, Lùi/Tiếp/Phát;
    mặt cắt da, mạch máu và hạch bạch huyết thay đổi theo thời điểm; 3 câu hỏi đoán trước (khi Phát, dừng lại
    ở câu chưa trả lời); đồ thị mức hoạt động (bấm để nhảy, rê để xem, có bảng thay thế). Đường cong là minh
    hoạ định tính (`responseAt` trong `@science/bio`).
  - Bảng so sánh miễn dịch bẩm sinh và thu được; thẻ dẫn sang các trang con.
  - **Các tế bào miễn dịch** (`/immunity/cells/`): cây biệt hoá từ tế bào gốc tạo máu qua tiền thân dòng tuỷ và
    dòng lympho tới 13 tế bào (kèm hồng cầu, tiểu cầu làm bối cảnh), ghi nơi tế bào chín (tuỷ xương, tuyến ức, trong
    mô, khi gặp kháng nguyên); bấm một nút để xem đường đi và thẻ chi tiết (`?cell=`); lưới thẻ 13 tế bào (vai trò,
    nơi sống, kích thước, tỉ lệ trong máu, tuổi thọ, điều thú vị kèm nguồn) lọc theo lớp, dòng, nơi sống; 10 tế bào có ảnh hiển vi thật kèm ghi công. Tế bào tìm
    được trong ⌘K.
  - **Trí nhớ miễn dịch** (`/immunity/memory/`): 2 câu hỏi đoán trước; mô phỏng lần 1/lần 2 (lần đầu là nhiễm bệnh,
    tiêm vaccine hay chưa từng gặp; khoảng cách 2 tháng tới 20 năm) với IgM, IgG và mầm bệnh trong hai cửa sổ 45
    ngày, ngưỡng triệu chứng, số ngày ốm, bảng thay thế; sáu loại vaccine (bên trong có gì, hệ miễn dịch học được
    gì, ví dụ). Đường cong là minh hoạ định tính (`antibodiesAt`, `infectionCourse`).
  - **Kháng thể** (`/immunity/antibodies/`): mô hình 3D thật IgG1 người (PDB 1HZH, 3Dmol tải khi cuộn tới, tự xoay
    tắt khi giảm chuyển động) cạnh sơ đồ chữ Y; tô theo phần (Fab, bản lề, Fc), chuỗi (nặng, nhẹ) hoặc vùng (biến
    đổi, hằng định); bấm một vùng trên mô hình hoặc sơ đồ để làm nổi và đọc giải thích; bật tắt chuỗi đường. 2 câu
    hỏi đoán trước. Chọn lọc dòng: chọn 1 trong 4 kháng nguyên, 96 tế bào B (27 kiểu thụ thể, mô hình đồ chơi),
    xem tế bào khớp, so sánh khớp/không khớp, kéo ngày 0–7 để xem dòng nhân lên thành tương bào và tế bào nhớ.
    V(D)J: bấm để ghép ngẫu nhiên V, D, J chuỗi nặng và V, J chuỗi nhẹ, kèm phép đếm tổ hợp. Năm lớp kháng thể
    (hình dạng, nơi ở, tỉ lệ trong máu, bán huỷ).
  - **Miễn dịch cộng đồng** (`/immunity/herd/`): câu hỏi đoán trước về sởi; 400 người, chọn bệnh (cúm, COVID-19
    chủng 2020, bại liệt, sởi; R0 kèm khoảng hay trích) hoặc kéo R0 0,5–18, kéo tỉ lệ đã tiêm (có vạch ngưỡng
    1 − 1/R0); Chạy/Dừng/Tới cuối/Về ngày 0/Ngẫu nhiên khác; đếm 4 trạng thái (màu kèm dấu phụ), đồ thị đang mắc và
    tổng đã mắc theo ngày, tóm tắt cuối đợt; đồ thị trung bình 12 lần chạy "tiêm x% thì bao nhiêu người chưa tiêm bị
    lây" (bấm để chọn mức). Tham số trên URL, cùng tham số cho cùng kết quả.
  - **Nhóm máu** (`/immunity/blood-types/`): câu hỏi đoán trước; chọn người cho và người nhận (8 nhóm), hình hồng
    cầu mang kháng nguyên (hình dạng khác nhau cho A, B, Rh), huyết tương mang kháng thể, và khi trộn (vón hay trôi
    tự do); kết quả hợp / vón / lệch Rh kèm giải thích; bảng tương hợp hồng cầu 8 × 8 bấm được.
  - **Khi hệ miễn dịch trục trặc** (`/immunity/disorders/`): câu hỏi đoán trước về dị ứng phấn hoa; bảng 3 × 3
    nhắm vào gì (mầm bệnh, thứ vô hại, chính cơ thể) × mạnh cỡ nào (không, vừa đủ, rất mạnh), mỗi hàng một ô khoẻ
    mạnh, ô chọn trên URL; ba bước của dị ứng (IgE, tế bào mast, histamine); đồ thị CD4 sau khi nhiễm HIV, không
    điều trị hoặc bắt đầu thuốc ở năm 0,5–14 (`?art=`), vùng bình thường và ngưỡng AIDS; thẻ bốn nhóm bệnh (dị ứng,
    tự miễn, suy giảm miễn dịch, phản ứng quá tay) với ví dụ, điều trị, tế bào liên quan.
  - **Hiểu lầm hay sự thật** (`/immunity/myths/`): 12 thẻ, đoán Sự thật/Hiểu lầm rồi xem đáp án, giải thích, nguồn;
    đếm số câu đoán đúng.
  - **Bản đồ cơ quan** (trang tổng quan, `?organ=`): hình người với tuỷ xương, tuyến ức, hạch bạch huyết, lách,
    amidan, ruột, da; dấu khác hình cho nơi sinh ra, nơi gặp mầm bệnh, hàng rào; thẻ chi tiết kèm tế bào hay gặp.
  - Quiz "Hệ miễn dịch" (21 câu, nhãn Sinh học trong danh sách chủ đề) và 16 mốc miễn dịch học trên dòng thời gian
    (từ Jenner 1796 tới vaccine mRNA 2020, tiêu đề dẫn tới trang liên quan).
- **Cây cảnh** (`/biology/plants/`), chia hai phần: A "Sinh học của cây" (hiểu vì sao), B "Chăm cây cảnh"
  (làm thế nào); mỗi cây ở phần B nối về lời giải thích ở phần A.
  - **Vì sao có lá không xanh** (`/biology/plants/leaf-colors/`): máy quang phổ lá (chọn 1 trong 30 lá, chọn vùng
    trên lá, kéo lượng diệp lục a/b, carotenoid, anthocyanin, màu cấu trúc → phổ ánh sáng hắt lại, phổ hấp thụ của
    từng sắc tố, màu tính ra, % ánh sáng bị nuốt); 3 câu hỏi đoán trước; năm cơ chế tạo màu, mỗi cơ chế có cây ví
    dụ mở thẳng trong máy. Cây đang chọn nằm trên URL (`?plant=`).
  - 30 cây mẫu, lọc theo chỗ đặt, cách tưới và loại bình (bộ lọc trên URL), mỗi cây một ảnh chụp thật kèm ghi công (cũng hiện trong máy quang phổ lá để so với lá vẽ): ánh sáng, tưới, độ ẩm, nhiệt độ tối thiểu, đất, hợp bình kín/hở/chậu, điều thú
    vị kèm nguồn. Cây tìm được trong ⌘K.
  - **Nhà máy lá** (`/biology/plants/photosynthesis/`): chỉnh ánh sáng, màu sáng, CO₂, nhiệt độ, lá ưa sáng hay ưa
    bóng → lượng CO₂ lấy vào sau khi trừ hô hấp, điểm bù ánh sáng, yếu tố nên chỉnh, đồ thị theo từng yếu tố; 6 tình
    huống mẫu, 2 câu đoán trước. Lựa chọn nằm trên URL (trừ trục đồ thị). Mô hình không có khí khổng đóng mở, cây C4 hay CAM.
  - **Bác sĩ cây** (`/biology/plants/care/`): 17 dấu hiệu ở lá, đất, chỗ đặt → tối đa 3 nguyên nhân nên kiểm tra
    trước, dấu hiệu ủng hộ và việc nên thử (lưu ở `?clues=`); 10 câu hiểu lầm hay sự thật kèm nguồn.
  - **Bình cây** (`/biology/plants/terrarium/`): mô phỏng bình 5 lít trong 7 ngày (nắp, ánh sáng, diện tích lá,
    nước → CO₂, nước, nhiệt độ, nhận xét); tự dựng bình tối đa 5 cây, báo cây lệch về loại bình, ánh sáng, cách
    tưới. Lưu trên URL. Chưa tính kích thước và tốc độ lớn của cây.
  - Quiz 20 câu, một bài học, 5 mốc trên dòng thời gian (loại "Thực vật").
- Bài học mở rộng: hai bài về miễn dịch (đáp ứng với mầm bệnh; trí nhớ và vaccine) và một bài về cây. Các bài này
  không gắn với lớp hay SGK.

## Thiên văn

- **12 cung hoàng đạo** (`/astronomy/zodiac/`): câu hỏi đoán trước (1/1 là Ma Kết nhưng Mặt Trời ở Nhân Mã);
  bầu trời theo ngày: kéo ngày trong năm (`?d=`), chạy một năm, nhìn từ trên (Trái Đất, Mặt Trời, vòng 13 chòm,
  chòm thấy lúc nửa đêm) cạnh dải trời vẽ từ sao Hipparcos với đường nối, ranh giới IAU, Mặt Trời, Mặt Trăng và 5
  hành tinh; vì sao là 12: vòng hoàng đạo với ba lớp bật tắt (vị trí Mặt Trời ở mỗi lần trăng tròn trong năm, 12
  cung đều 30°, 13 chòm thật) kèm bề rộng từng chòm; 4 thẻ điều ít ai biết.
- **Bầu trời đã đổi** (`/astronomy/zodiac/sky-today/`): câu hỏi đoán trước; tuế sai: kéo năm 3000 TCN – 15000
  (`?year=`) với 6 mốc (Kim tự tháp, Babylon, Hipparchus, hôm nay, sang Bảo Bình, Vega), bản đồ quanh cực Bắc
  hoàng đạo (cực Bắc thiên cầu, sao Bắc Cực gần nhất), dải trời quanh điểm xuân phân với 12 cung, độ nghiêng trục;
  tra ngày sinh (`?date=`): cung tử vi phương Tây, cung chiêm tinh Ấn Độ (Lahiri gần đúng), chòm IAU thật; số ngày
  Mặt Trời ở mỗi chòm trong năm nay; 4 thẻ điều ít ai biết.
- **Chiêm tinh và khoa học** (`/astronomy/zodiac/astrology-tests/`): mục lục 5 phần, câu đoán trước (bác sĩ hay
  Sao Hoả); 1. ba khẳng định của chiêm tinh; 2. năm phép thử (Carlson 1985, Dean & Kelly 2003, Hartmann 2006,
  tự quy gán của Eysenck, hiệu ứng Sao Hoả của Gauquelin) và mô phỏng đoán mò 1 trong 3 (30/116/500 lá số, vùng
  95%); 3. tháng sinh: Boland 2015, hiệu ứng tuổi tương đối, bảng mùa hai bán cầu so với cung kèm ví dụ đa xơ
  cứng; 4. bác sĩ hay Sao Hoả: chọn ngày và khoảng cách bác sĩ, so lực hút và lực thuỷ triều trên thang log;
  5. thí nghiệm Forer: chọn cung, đọc bản mô tả, chấm điểm, rồi mới biết mọi cung nhận cùng đoạn (không lưu gì).
- **Lịch sử 12 cung** (`/astronomy/zodiac/history/`): câu đoán trước (Bạch Dương từng là "Người làm thuê"); 14
  chặng từ kudurru, MUL.APIN tới Kepler, 12 chặng có ảnh hiện vật thật kèm ghi công; 12 thẻ cung (thẻ Urania's Mirror và ảnh chụp bầu trời, tên trong
  MUL.APIN, nguồn gốc, ngày theo tử vi so với ngày Mặt Trời thật sự ở chòm, sao sáng nhất); bảng so sánh 6 hệ và
  5 thẻ biến thể (thế giới Hồi giáo, rashi và nakshatra, 28 tú, 12 con giáp, năm con mèo). Tổng cộng 18 ảnh.
- Ngày "hôm nay" chỉ đọc sau khi trang chạy trên máy người xem (`useToday`); HTML tĩnh dùng 20/3/2026.
- Dòng thời gian khoa học có 9 mốc thiên văn (`domain: 'astronomy'`), gom được cả thế kỷ trước Công nguyên.
- Quiz "12 cung hoàng đạo" (21 câu, nhãn Thiên văn trong danh sách chủ đề).

## Dùng chung

- **Học** (`/learn`): thẻ ôn tập FSRS (4 bộ tự sinh + 6 bộ nội dung), quiz (theo dữ liệu, theo 14 chủ đề với 282
  câu, cân bằng phương trình, kéo-thả), chuỗi ngày học, 12 huy hiệu. Tiến độ lưu trên máy, xuất/nhập file JSON.
- **Bài học**: 6 bài Hoá học 10 có widget tương tác, 4 bài mở rộng (1 vật lý, 2 miễn dịch, 1 cây). **Dòng thời gian khoa học**: 42 mốc hoá học, 16 mốc miễn dịch học, 9 mốc thiên văn, 5 mốc thực vật, 6 mốc vật lý hiện đại + năm phát hiện
  nguyên tố.
- Tìm nhanh ⌘K (nguyên tố, hợp chất, hạt, trang), offline, hai ngôn ngữ, sáng/tối.

## Hạn chế đã biết

- Lighthouse mobile dưới 90 ở trang nguyên tố, hợp chất (85–87, do mô phỏng 4G chậm; LCP thật ≈ 130 ms) và dựng
  phân tử (87, do nạp RDKit ngay). Bài học có CLS ≈ 0,1 do đổi font. Chưa có cách rẻ để sửa.
- Chưa thử trên điện thoại thật và Safari thật (mới có WebKit giả lập).
- Dựng phân tử: khuôn vòng thơm mới có benzen; vòng khác (piridin, furan...) phải nhập SMILES.
- Khi mở panel nguyên tố, bảng phía sau tạm bỏ làm mờ của lăng kính.

## Chờ quyết định

- Tên site cuối cùng (đang là "Khoa học" / "Science") và giấy phép mã nguồn (LICENSE).
- Nơi deploy, CI/CD.
- Duyệt nội dung: xem [`noi-dung.md`](./noi-dung.md#cần-duyệt).

## Ý tưởng (chưa làm)

- **Vật lý**: nối hạt trong hộp sang phổ vạch, orbital hydro; phân rã beta ở mức quark nối với bản đồ hạt nhân;
  muon và giãn nở thời gian; ảnh OG cho trang hạt. Logic số đặt trong `packages/physics`.
- **Giao diện**: số chạy lên khi mở trang.

## Ngoài phạm vi (cần server)

Tài khoản, đồng bộ giữa thiết bị, lớp học, bảng xếp hạng chung, trợ lý AI, proxy PubChem dùng chung. Bản hiện tại
thay bằng: mọi chức năng mở, IndexedDB + file JSON, kỷ lục cá nhân, gọi PubChem trực tiếp có cache.
