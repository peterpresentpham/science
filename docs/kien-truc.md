# Kiến trúc

Site "Khoa học" giải thích khoa học tự nhiên theo **mảng** (domain): hiện có Hoá học, Vật lý và Sinh học. Site **tĩnh 100%**
(Next.js `output: 'export'`): không backend, không tài khoản, không bí mật phía server. Hai ngôn ngữ `vi`, `en`.

## Package

| Package            | Tên                | Nội dung                                                                                 |
| ------------------ | ------------------ | ---------------------------------------------------------------------------------------- |
| `packages/chem`    | `@science/chem`    | logic hoá học thuần TS: cấu hình electron, công thức, cân bằng, oxi hoá–khử, tinh thể, VSEPR, hạt nhân, so sánh dễ hình dung |
| `packages/physics` | `@science/physics` | dữ liệu và logic vật lý: 17 hạt Mô hình Chuẩn, 8 hadron, bốn lực, đơn vị eV             |
| `packages/bio`     | `@science/bio`     | dữ liệu và logic sinh học: 13 tế bào miễn dịch, mốc và đường cong (minh hoạ định tính) của đáp ứng miễn dịch, cây biệt hoá (`lineage.ts`), kháng thể và mầm bệnh lần 1/lần 2 (`memory.ts`), vùng của IgG, năm lớp kháng thể, chọn lọc dòng, V(D)J (`antibody.ts`), mô phỏng SIR trộn đều (`herd.ts`), nhóm máu ABO/Rh (`blood.ts`), bảng nhắm vào gì × mạnh cỡ nào, bốn nhóm bệnh và đường CD4 khi nhiễm HIV (`disorders.ts`), 12 câu hiểu lầm hay sự thật (`myths.ts`), vị trí cơ quan miễn dịch (`organs.ts`); cấu trúc PDB rút gọn trong `structures/` (`pnpm --filter @science/bio structures` để tải lại, cần mạng; `sync-data` chép sang `public/data/structures`); sắc tố lá → phổ → màu (`pigments.ts`), 12 cây mẫu (`plants.ts`) |
| `packages/astro`   | `@science/astro`   | dữ liệu và logic thiên văn: vị trí Mặt Trời, Mặt Trăng (Meeus), hành tinh (phần tử JPL 1800–2050), tuế sai và độ nghiêng trục (Laskar 1986), cung nhiệt đới / theo sao / chòm IAU (`zodiac.ts`), lực hút và lực thuỷ triều lên em bé (`gravity.ts`), mùa theo bán cầu (`seasons.ts`), phân phối nhị thức cho đoán mò (`chance.ts`); bản đồ sao quanh hoàng đạo và cực Bắc hoàng đạo trong `data/sky.json` (sao Hipparcos tới cấp 5,5, đường nối, ranh giới IAU, điểm hoàng đạo cắt ranh giới; `pnpm --filter @science/astro sky` để tải lại từ d3-celestial, cần mạng) |
| `packages/data`    | `@science/data`    | pipeline dữ liệu hoá học, ảnh, học liệu                                                  |
| `apps/web`         | `@science/web`     | giao diện Next.js 16, next-intl, Tailwind v4                                             |

Logic thuần (không React) đặt trong package của mảng, có test riêng. `apps/web/src/lib/<mảng>.ts` chỉ định dạng
cho giao diện.

## URL

```
/vi/                          trang chủ: thẻ các mảng, thang kích thước, phần học dùng chung
/vi/chemistry/                bảng tuần hoàn
/vi/chemistry/element/fe/     trang nguyên tố (118)
/vi/chemistry/compound/…      danh sách, trang hợp chất (171), /view?cid= cho chất bất kỳ (noindex)
/vi/chemistry/tools/…         molar-mass, balance, solubility, activity, trends
/vi/chemistry/lab/, builder/, compare/
/vi/physics/                  tổng quan vật lý
/vi/physics/particles/        bảng Mô hình Chuẩn + thang khối lượng
/vi/physics/particle/top/     trang từng hạt (17)
/vi/biology/                  tổng quan sinh học
/vi/biology/immunity/?organ=   hành trình một vết xước, hai lớp phòng thủ, bản đồ cơ quan, lối vào các trang con
/vi/biology/immunity/cells/?cell=<slug>   cây biệt hoá, thẻ 13 tế bào (#cell-<slug>)
/vi/biology/immunity/memory/  lần 1 và lần 2, các loại vaccine
/vi/biology/immunity/antibodies/   kháng thể 3D, chọn lọc dòng, V(D)J, năm lớp kháng thể
/vi/biology/immunity/herd/?r0=&v=&seed=   miễn dịch cộng đồng
/vi/biology/immunity/blood-types/?donor=&recipient=   nhóm máu (id: Opos, ABneg…)
/vi/biology/immunity/disorders/?target=&level=&art=   khi hệ miễn dịch trục trặc
/vi/biology/immunity/myths/   hiểu lầm hay sự thật
/vi/biology/plants/           chủ đề Cây: phần A (sinh học của cây), phần B (12 cây mẫu, #plant-<slug>)
/vi/biology/plants/leaf-colors/?plant=<slug>   máy quang phổ lá, năm cơ chế tạo màu
/vi/astronomy/                tổng quan thiên văn
/vi/astronomy/zodiac/?d=mm-dd   12 cung hoàng đạo: bầu trời theo ngày, vì sao là 12
/vi/astronomy/zodiac/sky-today/?year=&date=yyyy-mm-dd   tuế sai, tra ngày sinh, số ngày ở mỗi chòm
/vi/astronomy/zodiac/astrology-tests/   chiêm tinh dưới góc nhìn khoa học
/vi/learn, lessons, timeline, credits, privacy, offline     dùng chung
```

Link nội bộ dùng `Link` của `@/i18n/navigation`, đường dẫn không kèm locale. Site chưa deploy nên đổi URL chưa cần
chuyển hướng; sau khi deploy, đổi URL phải kèm trang chuyển hướng (export tĩnh không có redirect phía server).

## Dữ liệu

```
nguồn (PubChem, Bowserinator, NIST, IAEA) ──data:fetch──▶ packages/data/raw/   (snapshot, commit)
raw + curated/ + stories/ ──data:build (Zod)──▶ packages/data/dist/ ──sync-data──▶ apps/web/public/data/
```

- `pnpm data:fetch` cần mạng, chỉ chạy khi muốn cập nhật nguồn; build thường không cần mạng.
- `curated/`: dữ liệu tự biên soạn (hợp chất, tinh thể, ngọn lửa, lăng kính, phản ứng lab, học liệu, lịch sử). Mốc dòng thời gian và chủ đề quiz có trường `domain` (`chemistry` mặc định, `biology`); mốc có thể có `page` để tiêu đề dẫn tới trang trong site.
  `stories/`: câu chuyện 118 nguyên tố. Sai schema thì build dừng và chỉ rõ chỗ sai. Các script `check-*.ts`
  kiểm tra thêm (phản ứng cân bằng, cid tồn tại, ảnh thư viện…).
- Dữ liệu **lite** (cho bảng, nhúng vào HTML) và **full** (từng nguyên tố, tải khi mở).
- Ảnh nén sẵn và commit trong `packages/data/images/`; chỉ chạy `pnpm data:images` khi cần đổi ảnh.
- PubChem lúc chạy (`lib/pubchem.ts`): chỉ cho chất ngoài thư viện; tối đa 4 yêu cầu/giây, cache IndexedDB 30 ngày.

## Quy ước code

- Component server là mặc định; `"use client"` chỉ ở component lá cần tương tác.
- `three`, `3dmol`, `@rdkit/rdkit` không import ở cấp module; luôn `dynamic` hoặc `await import`, tải khi cần.
  RDKit (WASM ≈ 7 MB) chép vào `public/rdkit`, không commit, nạp bằng thẻ script ở trang builder.
- Dữ liệu từ bên ngoài đi qua Zod. `@science/chem` trả `Result<T, E>` thay vì throw.
- Đơn vị ghi trong tên trường (`meltingPointK`, `atomicRadiusPm`).
- Trạng thái chia sẻ được nằm trên URL (`lib/url-state.ts`, `useSyncExternalStore`): chế độ tô màu, lăng kính,
  bảng 32 cột, bảng 3D, so sánh, phương trình…
- Dữ liệu cá nhân (tiến độ học) đi qua interface `ProgressStore` (`lib/storage/`, IndexedDB qua Dexie). Sau này có
  tài khoản chỉ cần thêm một bản lưu từ xa.
- Màu dữ liệu theo nguyên tắc dataviz: thuộc tính số một sắc nhạt → đậm; phân loại dùng bộ màu đã kiểm mù màu;
  luôn có mã hoá phụ (chữ, hình dạng) và bảng thay thế.

## Thêm một mảng hoặc trang

1. `apps/web/src/lib/domains.ts`: thêm mục vào `DOMAINS` (id, href, `nav`, trang nào `primary`). Header, menu
   điện thoại và thẻ trên trang chủ đọc từ đây.
2. `apps/web/src/app/[locale]/<id>/`: các trang. Trang động cần `generateStaticParams` và `dynamicParams = false`.
3. `globals.css`: màu nhấn `[data-domain='<id>']` cho cả sáng và tối. `DomainScope` tự đặt `data-domain` theo
   đường dẫn.
4. `messages/{vi,en}.json`: `domains.<id>.{name,eyebrow,blurb}`, `nav.*`, `meta.<id>`. Chuỗi riêng của mảng để
   trong namespace của mảng, thêm namespace đó vào `DOMAIN_OWNED` (`src/i18n/client-messages.ts`) và tạo
   `app/[locale]/<id>/layout.tsx` gọi `clientMessages('<id>')`: layout gốc không gửi chuỗi của mảng xuống client,
   nên trang của mảng khác nhẹ hơn. Chuỗi mà ⌘K cần thì thêm vào `PALETTE_KEYS`.
5. `components/home/DomainCards.tsx`: hình minh hoạ (`ART`).
6. SEO: trang tĩnh vào `STATIC_PATHS` (`lib/seo.ts`), trang động vào `app/sitemap.ts`; metadata qua
   `pageMetadata()`; breadcrumb JSON-LD bắt đầu bằng `[meta.home, '/'], [meta.<id>, '/<id>/']`.
7. Tìm nhanh ⌘K: `components/layout/CommandPalette.tsx`.
8. Offline: nếu trang nặng hoặc nhiều trang, thêm vào gói trong `scripts/build-sw.mjs`.
9. Test: `apps/web/test/domains.test.ts` kiểm mỗi mục nav thuộc mảng và có nhãn hai ngôn ngữ.

## SEO và phát hành

- `pageMetadata()`: title, description, canonical, hreflang vi/en/x-default, Open Graph, Twitter.
- Ảnh OG 1200×630 sinh lúc build qua route `app/og/[locale]/[file]` ra file `.png` thật (không dùng
  `opengraph-image.tsx` vì export tĩnh ghi file không đuôi).
- `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, JSON-LD (`WebSite`, `BreadcrumbList`, `WebApplication`,
  `ChemicalSubstance`, `LearningResource`). `public/_headers` gợi ý header cache cho host hỗ trợ.
- Biến môi trường khi build: `NEXT_PUBLIC_SITE_URL` (bắt buộc với `pnpm build:release`, phải là https, không có
  `/` cuối), `NEXT_PUBLIC_BASE_PATH` nếu host dưới đường dẫn con, tuỳ chọn `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
  Host dưới đường dẫn con thì Google không đọc `robots.txt`; gửi sitemap thủ công trong Search Console.
- Tên site: `SITE_NAME` trong `lib/seo.ts`, cùng `meta.siteTitle`, `app/not-found.tsx`, `manifest.ts`.

## Offline

`scripts/build-sw.mjs` chạy sau `next build`, sinh `out/sw.js` và `out/offline-manifest.json` (không dùng Serwist
vì export tĩnh + Turbopack).

- Tự lưu "vỏ" ứng dụng (JS, CSS, font, icon, các trang chủ, `/offline`) và tối đa 120 trang đã mở.
- Gói do người dùng bấm tải ở `/offline`: trang, nguyên tố, hợp chất (theo ngôn ngữ), dữ liệu, ảnh thư viện,
  RDKit. Không precache hết vì mỗi trang nguyên tố ≈ 270 KB HTML, tổng ≈ 100 MB.
- Service worker chỉ đăng ký ở production và bỏ qua khi trình duyệt do máy điều khiển (Playwright).

## Giao diện (HUD)

Phong cách "bảng điều khiển phòng thí nghiệm": **tối là mặc định**, sáng là "bản vẽ kỹ thuật". Mọi màu là biến CSS
trong `apps/web/src/app/globals.css`; không viết màu cứng trong component.

- Nền: `body::before` vẽ lưới toạ độ 32/128 px và quầng sáng `--bg-glow` theo màu mảng.
- Font: Space Grotesk cho tiêu đề (`--font-display`), JetBrains Mono cho số liệu và nhãn.
- Tiện ích: `.hud-label`, `.hud-frame` (dấu góc), `.glow-hover`, `.hud-rail`, `.text-glow` (chỉ nền tối),
  `shadow-glow` (độ mạnh `--glow-strength`).
- Điểm nhấn: nền buồng bọt ở trang chủ (`components/home/BubbleChamber.tsx`, ~30 khung/giây, dừng khi ẩn tab hoặc
  ra khỏi màn hình); tia quét một lần trên bảng tuần hoàn (`.scan-sweep`); bảng Mô hình Chuẩn sáng các hạt chịu lực
  khi rê vào hạt truyền lực (thuần CSS `:has`, trong `.sm-grid`); mặt cắt vết xước ở trang hệ miễn dịch
  (`components/biology/JourneyScene.tsx`): mọi thứ là hàm của thời điểm, CSS transition lo chuyển động (`.bio-mv`).
- Màu sắc tố trên đồ thị phổ lá: `--pig-chla`, `--pig-chlb`, `--pig-car`, `--pig-anth`, `--pig-struct`. Màu lá
  minh hoạ không dùng biến CSS: tính từ sắc tố bằng `leafColor()` (giống nhau ở sáng và tối, vì đó là màu thật).
- Màu sinh học: `--bio-innate`, `--bio-adaptive`, `--bio-germ`, `--bio-blood`, `--bio-skin`, `--bio-tissue`;
  luôn kèm chữ hoặc chú thích, không dùng màu một mình.
- Mọi chuyển động tắt khi bật `prefers-reduced-motion`.
