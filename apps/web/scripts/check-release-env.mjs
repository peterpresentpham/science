// Chạy trước build bản phát hành (`pnpm build:release`): thiếu URL thật thì canonical, hreflang,
// sitemap và ảnh chia sẻ trỏ về localhost, nên dừng build thay vì chỉ cảnh báo.
const url = process.env.NEXT_PUBLIC_SITE_URL;
if (!url || /localhost|127\.0\.0\.1/.test(url) || !/^https:\/\//.test(url)) {
  console.error(
    '\n✗ NEXT_PUBLIC_SITE_URL phải là địa chỉ https thật của site (không phải localhost).\n' +
      '  Ví dụ: NEXT_PUBLIC_SITE_URL=https://example.com pnpm build:release\n'
  );
  process.exit(1);
}
if (url.endsWith('/')) {
  console.error('\n✗ NEXT_PUBLIC_SITE_URL không được kết thúc bằng "/".\n');
  process.exit(1);
}
console.log(`✓ NEXT_PUBLIC_SITE_URL = ${url}${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}`);
