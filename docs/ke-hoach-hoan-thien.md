# Kế hoạch hoàn thiện (chạy một lượt)

Mục tiêu: làm nốt các việc còn tồn đọng để có thể chạy liền một lượt dài, ít phải dừng hỏi. Thứ tự đi từ việc rẻ và chắc sang việc tốn thời gian hoặc cần quyết định. Mỗi pha có **tiêu chí xong** và **cách xử lý khi hỏng**.

Trạng thái xuất phát (2026-11-26): lab đã làm lại hoạt cảnh (e2e 71/71 trước khi thêm test builder), builder nhận dạng offline đã viết nhưng test e2e mới chưa chạy. `lint`, `typecheck`, `format:check`, `build` đang qua.

## 0. Điều kiện để chạy một lượt

`CLAUDE.md` cấm tự chạy test và Lighthouse nếu chưa được xác nhận, nên cần **cho phép một lần ở đầu lượt** (phạm vi: cả lượt này, không kéo sang việc khác):

| Cần cho phép            | Dùng ở pha | Ghi chú                                                         |
| ----------------------- | ---------- | --------------------------------------------------------------- |
| `pnpm test`, `vitest`   | 1, 2, 9    | unit test của core, data, web                                   |
| `pnpm e2e`, Playwright  | 1, 5, 6, 9 | gồm script tạm chụp ảnh/đo, xoá sau khi dùng                    |
| Lighthouse              | 7          | chạy trên bản build tĩnh, máy cục bộ                            |
| Cài trình duyệt WebKit  | 8          | `playwright install webkit firefox`, cần mạng, tải vài trăm MB  |

**Quyết định cần chốt trước khi chạy** (mặc định mình sẽ theo nếu bạn không đổi):

1. Prompt 0 của GPT còn dòng "commit", trái với quy tắc của bạn. Mặc định: **xoá dòng đó**, không đụng phần còn lại. Mình sẽ `grep` tìm file trước khi sửa.
2. Đối chiếu sách giáo khoa (pha 4): mình không có sách trong tay. Mặc định: đối chiếu với nguồn công khai có thể tra (IUPAC, bảng độ tan chuẩn, bảng khối lượng đồng vị), **chỉ sửa khi hai nguồn độc lập đồng ý**, còn lại ghi vào báo cáo cho bạn tự xét.
3. Mở rộng lab (pha 10) là tuỳ chọn. Mặc định: **bỏ qua**, trừ khi bạn nói làm.

Quy ước cả lượt: không commit; sau mỗi pha chạy `lint`, `typecheck`, `format:check`; báo cáo cuối nêu rõ cái gì đã chạy, cái gì chưa.

## Pha 1: Xác nhận trạng thái hiện tại (≈ 10 phút)

- Chạy `pnpm test` và `pnpm e2e` một lần để biết nền xanh trước khi thêm gì (gồm test builder mới ở `m9.spec.ts`).
- **Xong khi:** tất cả qua. **Nếu hỏng:** sửa lỗi của chính mình ngay (đây là test mới hoặc code mới viết); lỗi cũ không rõ nguyên nhân thì ghi lại và đi tiếp.

## Pha 2: Unit test cho logic chưa có test (≈ 1,5 giờ)

Đặt trong `apps/web/test/` (vitest, `include: test/**/*.test.ts`), thuần Node, không cần trình duyệt.

- `lab-match.test.ts`: `findReaction` (khớp theo tập chất bất kể thứ tự; thiếu đun nóng → `needsHeat`; thiếu xúc tác → `needsCatalyst`; chất lạ → `noMatch`), `buildShelf`, `catalystsOf`, `groupOf`.
- `lab-observe.test.ts`: `actualSigns` cho vài phản ứng đại diện (kết tủa, khí, màu, nhiệt, ánh sáng), `scorePrediction` (đoán đủ, thừa, thiếu).
- `lab-color.test.ts`: `mixColor` (hai đầu, giữa, không có màu), `colorsDiffer`, `clamp01`, độ mờ tối thiểu.
- `lab-reactions-data.test.ts`: mọi phản ứng trong `dist/learning/reactions.json` có `findReaction` trả về chính nó khi đưa đúng tập chất và điều kiện (bắt lỗi dữ liệu mới thêm).
- `molecule.test.ts`: `toMolblock` rồi `fromMolblock` giữ nguyên số nguyên tử, liên kết, điện tích; `hillFormula`; `netCharge`; `chargeText`; `addRing`, `attachGroup`.
- `recognize.test.ts`: nạp RDKit từ `public/rdkit` bằng `createRequire` (bỏ qua test nếu thư mục chưa có); ethanol vẽ nhiều kiểu → CID 702; benzen Kekulé và thơm → cùng CID; chuỗi SMILES sai → `null`; 171/171 chất không trùng khoá.
- Test cho `parseConfig` và streak: tìm vị trí thật của hai hàm này (core và `lib/learn`), viết các ca biên (cấu hình có lõi khí hiếm, ngoại lệ Cr/Cu, ngày liên tiếp/đứt/lùi múi giờ).
- Đồng thời **kiểm tra điều kiện dữ liệu GPT**: chạy lại các `check-*.ts` (gallery, history, lessons, quiz, flashcards, reactions) và ghi vào báo cáo.
- **Xong khi:** `pnpm test` xanh, số test tăng rõ rệt. **Nếu test phát hiện lỗi thật trong code:** sửa code (không sửa test cho khớp lỗi), ghi vào báo cáo.

## Pha 3: Đồng bộ tài liệu (≈ 15 phút)

- `docs/ke-hoach-implement.md`: tích các checkbox đã làm xong (dòng 111, 124, 140, 141 và nội dung tương ứng); dòng 76 và 93 tích sau khi pha 1 chạy test qua; thêm ngày/trạng thái.
- Viết lại câu "chưa có test" ở mục lab/builder cho đúng sau pha 2.
- Không đụng nội dung kế hoạch cũ ngoài checkbox và trạng thái.
- **Xong khi:** `grep "\[ \]"` chỉ còn các việc thực sự chưa làm (Lighthouse, offline thủ công… nếu chưa tới).

## Pha 4: Đối chiếu dữ liệu với nguồn tham khảo (≈ 1,5 giờ)

Viết script kiểm trong `packages/data/scripts/` (hoặc chạy một lần rồi xoá nếu chỉ để báo cáo), đầu ra là báo cáo `docs/doi-chieu-du-lieu.md`:

1. **Độ tan** (`apps/web/src/lib/solubility.ts`): liệt kê toàn bộ ô bảng; so với quy tắc độ tan chuẩn (muối nitrat, kim loại kiềm, amoni đều tan; clorua trừ Ag, Pb, Hg(I); sunfat trừ Ba, Pb, Ca ít tan…). Ghi mọi ô lệch.
2. **Dãy hoạt động**: kiểm vị trí Hg và Ag (Hg đứng trước Ag, cả hai sau H), thứ tự cả dãy so với dãy Beketov chuẩn.
3. **Số khối Sg, Bh, Hs, Mt** (và các nguyên tố nặng khác): so với đồng vị bền nhất/dài nhất theo `nuclides.json` và bảng IUPAC.
4. **Tên gọi**: tên IUPAC và tên cổ điển Việt hoá của 171 hợp chất (ví dụ "sắt(III) hiđroxit" so với "Fe(OH)₃"); phát hiện tên thiếu hoặc nhầm hoá trị.
5. **Phản ứng lab**: tái kiểm cân bằng, màu kết tủa/dung dịch với bảng hiện tượng thông dụng ở lớp 10–12 (ví dụ Fe(OH)₃ nâu đỏ, Cu(OH)₂ xanh lơ).
- Sửa khi **hai nguồn độc lập đồng ý**; chưa chắc thì ghi vào mục "cần bạn xem" trong báo cáo, không sửa.
- **Xong khi:** báo cáo có danh sách đã sửa / cần xem; `pnpm data:build` và `check-*.ts` vẫn qua.

## Pha 5: Gói offline (service worker) (≈ 1 giờ)

Script Playwright tạm (xoá sau khi dùng) trên bản build tĩnh:

- Mở trang, chờ service worker `activate`, tải từng gói (`pages`, `elements`, `compounds`, `data`, `gallery`, `rdkit`) qua giao diện offline.
- Đặt `context.setOffline(true)`, kiểm các đường: `/vi/`, một trang nguyên tố, một trang hợp chất, `/vi/lab?r=agno3-nacl`, `/vi/lessons`, `/vi/timeline`, `/vi/builder` (vẽ ethanol từ SMILES và nhận ra tên), ảnh gallery. Ngôn ngữ en tương tự.
- Kiểm: trang nào không nằm trong gói thì hiện trang 404/offline hợp lý, không trắng trơn.
- Kiểm cập nhật: build lần hai khác phiên bản, xem cache cũ có được thay.
- **Xong khi:** các đường trên đều tải được khi offline; lỗi tìm ra thì sửa (`build-sw.mjs` hoặc danh sách gói) và chạy lại.

## Pha 6: Hiệu năng chạy thật (≈ 1 giờ)

Script đo tạm bằng Playwright + CDP, không cần Lighthouse:

- FPS trung bình và số frame rớt trong hoạt cảnh lab (3 phản ứng nặng: `mg-o2`, `na-water`, `zn-hcl`), mô hình 3D, mô hình nguyên tử Bohr, trong điều kiện giả lập CPU chậm 4×.
- INP gần đúng: thời gian từ thao tác (mở menu, chọn phản ứng, đổi tab) tới frame kế.
- Nếu hoạt cảnh lab dưới ngưỡng (mặc định: dưới 30 fps ở CPU 4×): giảm số phần tử SVG (bọt, hạt kết tủa), bỏ bộ lọc mờ khi tụt, rồi đo lại.
- **Xong khi:** số đo ghi vào báo cáo; không có chỗ nào dưới ngưỡng, hoặc đã nêu rõ chỗ nào còn dưới.

## Pha 7: Lighthouse (≈ 45 phút)

- Chạy Lighthouse mobile và desktop trên bản build tĩnh (`pnpm exec serve out`) cho: trang chủ, một nguyên tố, `/compound`, `/lab`, `/lessons`, `/builder`, `/timeline`.
- Mục tiêu (từ kế hoạch gốc): Performance ≥ 90 mobile trên trang chủ và nguyên tố, Accessibility ≥ 95, SEO ≥ 95, Best Practices ≥ 95.
- Sửa các lỗi rẻ và rõ (kích thước ảnh, `alt`, tương phản, thiếu nhãn, kích thước chạm, tải trì hoãn); các lỗi tốn công (đổi kiến trúc) thì ghi vào báo cáo.
- Chạy lại để xác nhận điểm sau khi sửa.
- **Xong khi:** báo cáo có bảng điểm trước/sau.

## Pha 8: Đa trình duyệt (≈ 1 giờ)

- `playwright install webkit firefox`, thêm tạm project `webkit` và `firefox` (và một thiết bị iPhone giả lập) vào cấu hình chạy, **chỉ cho một nhóm test chọn lọc** (`m9.spec.ts`, phần responsive, `tools.spec.ts`) để tránh chạy lâu.
- Kiểm riêng cho Safari/WebKit: `mix-blend-mode` và bộ lọc mờ SVG của lab (chụp ảnh so với Chromium), `<dialog>` của gallery, RDKit WASM, SMIL.
- Sửa lỗi riêng của một trình duyệt bằng cách làm nhẹ kỹ thuật (không thêm hack theo user agent).
- Quyết định cấu hình: giữ project mới trong `playwright.config.ts` hay chỉ chạy tạm (mặc định: **chỉ chạy tạm**, không làm `pnpm e2e` chậm đi).
- **Xong khi:** nhóm test chọn lọc xanh trên cả ba engine, hoặc lỗi còn lại được ghi rõ.
- **Giới hạn:** đây là giả lập, **không thay cho máy thật**. Mục "thử trên điện thoại thật" vẫn cần bạn tự làm; mình sẽ đưa danh sách 8–10 điểm cần nhìn.

## Pha 9: Kiểm tra cuối (≈ 20 phút)

- `pnpm check` (format, lint, typecheck, test, build, e2e) một lần cho toàn bộ.
- Báo cáo cuối bằng tiếng Việt: đã làm gì mỗi pha, số test, điểm Lighthouse, những gì **chưa** làm và vì sao, những gì cần bạn xem.

## Pha 10 (tuỳ chọn, chỉ làm khi bạn đồng ý)

- Thêm phản ứng cho lab (hiện 50), cùng khuôn dữ liệu và `check-reactions.ts`.
- Chia sẻ kết quả thí nghiệm: link đã có sẵn (`?r=`), thêm ảnh chụp kết quả hoặc nút sao chép link.
- Hoạt cảnh lab bằng three.js: **không đề xuất** (nặng bundle, thêm 1–2 ngày).

## Ngoài khả năng chạy tự động

- Thử trên điện thoại và Safari thật; cảm nhận mượt/giật bằng tay.
- Đối chiếu bằng sách giáo khoa giấy: mình chỉ làm được phần tra nguồn công khai.
- Quyết định về nội dung nên giữ/xoá khi báo cáo đối chiếu có chỗ hai nguồn mâu thuẫn.

## Ước lượng và thứ tự dừng

| Pha | Việc                    | Thời gian | Có thể dừng giữa chừng? |
| --- | ----------------------- | --------- | ----------------------- |
| 1   | Nền xanh                | 10 phút   | Có                      |
| 2   | Unit test               | 1,5 giờ   | Có (mỗi file độc lập)   |
| 3   | Tài liệu                | 15 phút   | Có                      |
| 4   | Đối chiếu dữ liệu       | 1,5 giờ   | Có (mỗi mục độc lập)    |
| 5   | Offline                 | 1 giờ     | Có                      |
| 6   | Hiệu năng               | 1 giờ     | Có                      |
| 7   | Lighthouse              | 45 phút   | Có                      |
| 8   | Đa trình duyệt          | 1 giờ     | Có                      |
| 9   | Kiểm tra cuối           | 20 phút   | Không (kết thúc lượt)   |

Tổng khoảng **7–8 giờ** làm việc của mình (ước chừng, phụ thuộc vào số lỗi tìm ra ở pha 4–8). Nếu bị ngắt giữa chừng, tài liệu và mã đã sửa vẫn nhất quán vì mỗi pha tự chạy `lint`, `typecheck`, `format:check` trước khi sang pha sau.

## Kết quả lượt chạy (2026-11-26)

| Pha | Kết quả                                                                                                                                                                                                                       |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Nền xanh: unit 455 + 26 + 38, e2e 72/72.                                                                                                                                                                                      |
| 2   | Thêm 63 unit test cho web (38 → 101): `lab-color`, `lab-reactions`, `molecule`, `recognize` (RDKit thật), `config-parse`, `streak`. Phát hiện và sửa **1 lỗi thật**: `parseConfig('1s²2s²2p⁴')` viết liền trả `null`. |
| 3   | Tích hết checkbox; `docs/ke-hoach-implement.md` không còn `[ ]`.                                                                                                                                                              |
| 4   | Báo cáo ở `docs/doi-chieu-du-lieu.md`: sửa 2 ô độ tan (HgSO₄, CaS), chuẩn hoá 14 tên tiếng Anh; 4 mục cần bạn xem.                                                                                                            |
| 5   | Offline đạt 70/70 (35 mỗi ngôn ngữ): 21 trang + 7 trang nguyên tố/hợp chất mẫu + gói data/gallery/rdkit + builder nhận ra ethanol + ảnh + lab, ngắt mạng thật, không lỗi console. Trang không có trong gói rơi về trang "Dùng offline". |
| 6   | Lab 59–60 fps ở CPU chậm 4× (39,6 fps ở 6× màn 390 px); độ trễ thao tác 64–104 ms; mô hình Bohr 60 fps.                                                                                                                       |
| 7   | Lighthouse: Accessibility, Best Practices, SEO đều ≥ 96 ở cả 7 trang. Sửa CLS lab (0,148 → 0). Còn dưới mục tiêu: xem bên dưới.                                                                                                |
| 8   | WebKit desktop 72/72, iPhone 14 giả lập qua `m9` + `tools` (34/36 → sửa test → đủ). Lab render trên Safari giống Chromium.                                                                                                    |
| 9   | `pnpm check` qua toàn bộ.                                                                                                                                                                                                     |

### Lighthouse (bản build tĩnh, serve cục bộ)

| Trang                |        Mobile | Desktop |
| -------------------- | ------------: | ------: |
| Trang chủ            |           100 |     100 |
| Nguyên tố (Fe)       |       85 – 86 |      99 |
| Hợp chất (ethanol)   |       85 – 87 |     100 |
| Lab                  |           100 |     100 |
| Bài học              |            98 |      96 |
| Dựng phân tử         |            87 |     100 |
| Dòng thời gian       |           100 |     100 |

Dưới mục tiêu 90 trên mobile: nguyên tố, hợp chất, dựng phân tử.

- **Nguyên tố, hợp chất:** LCP đo thật chỉ 131 ms, nhưng mô phỏng 4G chậm của Lighthouse cho 4,0–4,4 s. Thử `experimental.inlineCss` không cải thiện mà làm dung lượng build gấp đôi (328 → 644 MB), đã hoàn tác. Chưa tìm được cách rẻ.
- **Dựng phân tử:** TBT 520 ms do nạp RDKit (WASM 7 MB) ngay khi vào trang. Trì hoãn nạp sẽ làm điểm đẹp hơn nhưng người dùng phải chờ lâu hơn, nên giữ nguyên.
- **Bài học:** CLS 0,098–0,121 do đổi font chữ web (font không preload để nhẹ LCP ở trang có ảnh). Cách chữa là preload font thân, đổi lại làm chậm LCP; để mở.
- Cache TTL = 0 là do `serve` cục bộ không gửi header cache; cần cấu hình ở nơi triển khai thật.
