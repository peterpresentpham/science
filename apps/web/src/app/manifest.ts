import type { MetadataRoute } from 'next';

import { BASE_PATH } from '@/lib/elements';
import { iconUrl, SITE_NAME, THEME_COLOR } from '@/lib/seo';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME.vi}: hoá học, vật lý và sinh học tương tác`,
    short_name: SITE_NAME.vi,
    description:
      'Khoa học tự nhiên tương tác: bảng tuần hoàn 118 nguyên tố, phòng thí nghiệm ảo, Mô hình Chuẩn, các hạt cơ bản và hệ miễn dịch.',
    start_url: `${BASE_PATH}/vi/`,
    scope: `${BASE_PATH}/`,
    display: 'standalone',
    background_color: '#0b0f1c',
    theme_color: THEME_COLOR,
    lang: 'vi',
    categories: ['education', 'science'],
    icons: [
      { src: iconUrl('icon-192.png'), sizes: '192x192', type: 'image/png' },
      { src: iconUrl('icon-512.png'), sizes: '512x512', type: 'image/png' },
      {
        src: iconUrl('icon-maskable-512.png'),
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
