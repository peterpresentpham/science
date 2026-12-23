# Khoa học: hoá học, vật lý và sinh học tương tác

Web **hoàn toàn tĩnh** (Next.js static export), không có backend và không cần tài khoản.
Giải thích khoa học tự nhiên bằng hình ảnh tương tác, chia theo mảng: Hoá học (`/chemistry`), Vật lý (`/physics`), Sinh học (`/biology`), Thiên văn (`/astronomy`).
Tài liệu (tiếng Việt):

- [`docs/kien-truc.md`](docs/kien-truc.md): package, dữ liệu, quy ước, cách thêm mảng, SEO, offline, giao diện
- [`docs/tinh-nang.md`](docs/tinh-nang.md): các trang và tham số URL, tính năng, hạn chế, việc chờ quyết định, ý tưởng
- [`docs/noi-dung.md`](docs/noi-dung.md): nguyên tắc nội dung, văn phong, nguồn dữ liệu, mục cần duyệt

## Cấu trúc

```
apps/web         Next.js (App Router, output: "export"), next-intl (vi/en), Tailwind v4
packages/chem    @science/chem: logic hoá học thuần TS (cấu hình electron, ...), test bằng Vitest
packages/physics @science/physics: dữ liệu và logic vật lý (Mô hình Chuẩn, đơn vị, lực cơ bản)
packages/bio     @science/bio: dữ liệu và logic sinh học (tế bào miễn dịch, đáp ứng miễn dịch)
packages/data    @science/data: pipeline dữ liệu (PubChem + Bowserinator → Zod → dist/*.json)
```

## Lệnh

```bash
pnpm install
pnpm dev               # build dữ liệu rồi chạy http://localhost:3011/vi/
pnpm build             # build dữ liệu + web; trang tĩnh nằm ở apps/web/out
pnpm check             # format + lint + typecheck + test + build + e2e
pnpm test              # unit test (chem, physics, data, web)
pnpm e2e               # Playwright trên bản build tĩnh (cần build trước)
pnpm lint              # ESLint (lint:fix để tự sửa)
pnpm format            # Prettier (format:check)
pnpm data:fetch        # tải lại dữ liệu nguồn vào packages/data/raw (snapshot được commit)
```

## Ảnh nguyên tố

Ảnh nằm sẵn trong `packages/data/images/` (WebP 640px + 240px, kèm `manifest.json` ghi công) và được commit,
nên build không cần mạng. Chỉ chạy lại khi muốn cập nhật ảnh:

```bash
pnpm data:images            # tải ảnh còn thiếu
pnpm data:images --force    # tải lại tất cả
```

Script lấy URL và chuỗi ghi công từ Bowserinator, chỉ nhận các giấy phép trong `PHOTO_LICENSES`
(`packages/data/src/photo.ts`). Ảnh cần xử lý tay khai báo trong `packages/data/curated/image-overrides.ts`.
Danh sách ghi công đầy đủ ở trang `/vi/credits/`.

## Dữ liệu & giấy phép

- PubChem Periodic Table (NIH, public domain).
- [Bowserinator/Periodic-Table-JSON](https://github.com/Bowserinator/Periodic-Table-JSON): **CC BY-SA 3.0**.
  Dữ liệu dẫn xuất (`packages/data/dist`) vì vậy cũng theo CC BY-SA 3.0.
