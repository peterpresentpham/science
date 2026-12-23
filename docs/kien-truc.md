# Kiến trúc

Site "Khoa học" giải thích khoa học tự nhiên bằng hình tương tác, chia theo **mảng**: Hoá học, Vật lý, Sinh học, Thiên văn.

- **Tĩnh 100%**: Next.js `output: 'export'`, không backend, không tài khoản, không bí mật phía server.
- Hai ngôn ngữ: `vi`, `en`.
- Danh sách trang và tham số URL: [`tinh-nang.md`](./tinh-nang.md). Nguồn dữ liệu và giấy phép: [`noi-dung.md`](./noi-dung.md).

## Package

| Thư mục            | Nội dung                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| `apps/web`         | Giao diện: Next.js 16, next-intl, Tailwind v4                                                           |
| `packages/chem`    | Logic hoá học: cấu hình electron, công thức, cân bằng phương trình, oxi hoá–khử, tinh thể, VSEPR, hạt nhân |
| `packages/physics` | 17 hạt cơ bản, 8 hadron, bốn lực, đơn vị eV, mô phỏng lượng tử, sự kiện Higgs của CMS                   |
| `packages/bio`     | Miễn dịch (tế bào, kháng thể, nhóm máu, lây lan) và cây (sắc tố lá, quang hợp, 30 cây cảnh, bình cây)   |
| `packages/astro`   | Vị trí Mặt Trời, Mặt Trăng, hành tinh; nhật thực, nguyệt thực; tuế sai, cung hoàng đạo; Dải Ngân Hà     |
| `packages/photos`  | Ảnh thật của mọi mảng (trừ ảnh nguyên tố), kèm tác giả và giấy phép                                      |
| `packages/data`    | Dữ liệu hoá học, ảnh nguyên tố, và học liệu của **mọi** mảng (bài học, quiz, thẻ, dòng thời gian)        |

Tên package là `@science/<thư mục>`. Logic thuần (không React) nằm trong package của mảng và có test riêng;
`apps/web/src/lib/<mảng>.ts` chỉ định dạng cho giao diện.

## Dữ liệu

```
nguồn ngoài ──data:fetch──▶ packages/data/raw/  (có commit)
raw + curated + stories ──data:build, kiểm bằng Zod──▶ packages/data/dist/
dist, ảnh, bản đồ… của các package ──sync-data──▶ apps/web/public/  (không commit)
```

`pnpm dev` và `pnpm build` tự chạy `data:build` và `sync-data`. **Build không cần mạng.**

- `packages/data/curated/`: dữ liệu tự soạn. `packages/data/stories/`: câu chuyện của 118 nguyên tố. Sai schema thì build dừng và
  chỉ ra chỗ sai; các script `check-*.ts` kiểm thêm (phương trình cân bằng, chất có tồn tại, đủ ảnh…).
- Bảng tuần hoàn nhúng dữ liệu rút gọn vào HTML; dữ liệu đầy đủ của từng nguyên tố tải khi mở.
- Học liệu có trường `domain` (mặc định `chemistry`). Bài Hoá học bắt buộc ghi lớp và SGK. Thêm bài học thì thêm id vào
  `expected` trong `scripts/check-lessons.ts`.
- Chất ngoài thư viện được hỏi thẳng PubChem từ trình duyệt (`lib/pubchem.ts`), có giới hạn tốc độ và cache.

Các lệnh dưới đây cần mạng, chỉ chạy khi muốn cập nhật nguồn; kết quả đều được commit:

| Lệnh                                       | Tải gì                                                   |
| ------------------------------------------ | -------------------------------------------------------- |
| `pnpm data:fetch`                          | Dữ liệu nguyên tố                                        |
| `pnpm data:images`                         | Ảnh nguyên tố                                            |
| `pnpm --filter @science/photos images`     | Ảnh thật của các mảng                                    |
| `pnpm --filter @science/physics cms`       | Sự kiện bốn lepton của CMS                               |
| `pnpm --filter @science/bio structures`    | Cấu trúc protein                                         |
| `pnpm --filter @science/astro sky`         | Sao, đường nối và ranh giới chòm sao                     |
| `pnpm --filter @science/astro textures`    | Bản đồ bề mặt thiên thể, sao nền; thêm tên để tải vài bản đồ |
| `pnpm --filter @science/astro galaxy`      | Hình Dải Ngân Hà, sao gần Mặt Trời, cụm sao cầu          |

### Thêm ảnh thật

1. Thêm mục vào `packages/photos/data/<bộ>.json`: id, nguồn, tác giả, giấy phép, ghi chú nếu cần. Bộ mới thì khai báo thêm trong
   `packages/photos/src/index.ts`.
2. Chạy lệnh `images`. Script đối chiếu giấy phép với trang gốc rồi mới tải, và lưu hai cỡ WebP 480 px và 1200 px.
3. Lấy ảnh bằng `getPhoto` (thiếu thì báo lỗi) hoặc `findPhoto` (ảnh không bắt buộc), hiển thị bằng `components/ui/Photo.tsx`.
   Chỉ gọi ở server component; component client nhận ảnh dựng sẵn qua prop.
4. Kiểm tra ảnh đã có trong trang `/credits`.

## Quy ước code

- Mặc định là server component; `"use client"` chỉ đặt ở component cần tương tác.
- Link nội bộ dùng `Link` từ `@/i18n/navigation`, đường dẫn không kèm ngôn ngữ.
- Trạng thái đáng chia sẻ nằm trên URL (`lib/url-state.ts`).
- Tiến độ học đi qua interface `ProgressStore` (`lib/storage/`), hiện lưu bằng IndexedDB.
- Dữ liệu từ bên ngoài phải qua Zod. `@science/chem` trả `Result<T, E>` thay vì throw.
- Tên trường ghi kèm đơn vị: `meltingPointK`, `atomicRadiusPm`.
- `three`, `3dmol`, `@rdkit/rdkit` rất nặng: chỉ tải khi cần (`dynamic` hoặc `await import`), không import ở đầu file.
- "Hôm nay" chỉ đọc trên máy người xem (`useToday`); HTML dựng sẵn dùng một ngày cố định.

## Đồ hoạ thiên văn

Khung hình luôn nền đen ở cả giao diện sáng lẫn tối. Phần dùng chung (chuột, cảm ứng, đường bay camera, nhãn, nút) ở `components/space/`.

- **Hệ Mặt Trời, Dải Ngân Hà** (`components/solar/`, `components/galaxy/`): `scene.ts` là three.js thuần, `shaders.ts` là GLSL, file
  `.tsx` là giao diện. Kích thước chênh nhau hàng tỉ lần, nên mỗi khung hình cảnh được dời gốc về điểm đang ngắm và thu phóng để camera
  luôn cách 10 đơn vị; nếu không, số thực 32 bit sẽ làm hình bị rung.
- **Thiên hà** là một ảnh phẳng được shader dựng thành khối có độ dày. Cảnh đứng yên nên chỉ vẽ lại khi camera đổi.
- **Nhật thực, nguyệt thực** (`components/eclipse/`): `scene.ts` là cảnh 3D, trục x luôn chỉ về Mặt Trời. Mặt Trăng được kéo lại gần
  nhưng giữ nguyên độ lệch khỏi trục, nên bóng trúng hay trượt vẫn đúng. Vết bóng trên mặt đất tính từ vị trí thật ở từng điểm ảnh;
  công thức độ che có ở cả `scene-shaders.ts` và `packages/astro/src/eclipse.ts`, sửa một bên thì phải sửa bên kia. Ô nhìn từ mặt đất
  là shader phẳng (`panel.ts`).

## Thêm một trang

1. `lib/domains.ts`: thêm vào `nav` của mảng. Header, menu và thẻ trang chủ đọc từ đây.
2. `app/[locale]/<mảng>/<trang>/page.tsx`. Trang động cần `generateStaticParams` và `dynamicParams = false`.
3. `messages/vi.json` và `en.json`: nội dung trang, `nav.*`, mô tả trong `meta.*`.
4. SEO: `pageMetadata()`, breadcrumb, và `STATIC_PATHS` trong `lib/seo.ts` (trang động: `app/sitemap.ts`).
5. Tìm nhanh ⌘K: `components/layout/CommandPalette.tsx`; nếu tiêu đề thuộc chuỗi riêng của mảng thì thêm vào `PALETTE_KEYS`
   trong `i18n/client-messages.ts`.
6. Thẻ dẫn tới trang ở trang tổng quan của mảng, và cập nhật `docs/`.

Các đường dẫn trên tính từ `apps/web/src/`. `apps/web/test/domains.test.ts` kiểm nhãn hai ngôn ngữ của mỗi mục menu.

**Thêm cả một mảng** thì làm thêm:

- `DOMAINS` trong `lib/domains.ts`, hình minh hoạ trong `components/home/DomainCards.tsx`.
- Màu nhấn `[data-domain='<id>']` trong `globals.css`, cho cả sáng và tối.
- `domains.<id>.*` và `meta.<id>` trong messages.
- Chuỗi riêng của mảng: thêm namespace vào `DOMAIN_OWNED` (`i18n/client-messages.ts`) rồi bọc layout của mảng bằng `<MoreMessages>`.
  Nhờ vậy trang của mảng khác không phải tải các chuỗi này.

## SEO và phát hành

- `pageMetadata()` lo title, mô tả, canonical, hreflang và ảnh chia sẻ. Ảnh chia sẻ sinh lúc build ở `app/og/[locale]/[file]`.
- `pnpm build:release` bắt buộc có `NEXT_PUBLIC_SITE_URL` (https, không có `/` cuối). Tuỳ chọn: `NEXT_PUBLIC_BASE_PATH` khi đặt site
  dưới đường dẫn con, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- Đặt dưới đường dẫn con thì Google không đọc `robots.txt`: phải gửi sitemap thủ công trong Search Console.
- Site chưa deploy nên đổi URL còn tự do. Sau khi deploy, đổi URL phải kèm trang chuyển hướng, vì site tĩnh không có redirect phía server.
- Đổi tên site: `SITE_NAME` trong `lib/seo.ts`, `meta.siteTitle`, `app/not-found.tsx`, `manifest.ts`.

## Offline

`scripts/build-sw.mjs` chạy sau `next build`, sinh `out/sw.js` và `out/offline-manifest.json`.

- **Tự lưu**: JS, CSS, font, icon, trang chủ, bảng tuần hoàn, trang `/offline`, và tối đa 120 trang đã mở.
- **Người dùng bấm tải** ở `/offline`: các gói trang, nguyên tố, hợp chất, dữ liệu, ảnh thư viện, RDKit. Không tải sẵn vì tổng cộng
  hơn 100 MB. Trang mới tự vào gói trang.
- Service worker chỉ chạy ở bản production, và bỏ qua trình duyệt do máy điều khiển (Playwright).

## Giao diện

Phong cách bảng điều khiển phòng thí nghiệm; **tối là mặc định**.

- Màu là biến CSS trong `app/globals.css`, không viết cứng trong component. Ngoại lệ: khung thiên văn nền đen, và màu tính từ dữ liệu
  như màu lá.
- Không dùng màu một mình: luôn kèm chữ, hình dạng hoặc bảng. Màu phân loại phải phân biệt được với người mù màu.
- Font: Space Grotesk cho tiêu đề, JetBrains Mono cho số liệu.
- Tiện ích có sẵn: `.hud-label`, `.hud-frame`, `.glow-hover`, `.text-glow`.
- Mọi chuyển động tự chạy phải tắt khi người dùng bật `prefers-reduced-motion`.
