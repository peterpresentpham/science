import { getPhoto } from '@science/photos';

import { SIGNS } from './astro';

/** Hiện vật ở trang lịch sử 12 cung, theo thứ tự xuất hiện; chú thích ở `astronomy.history.photos` */
export const ARTIFACT_IDS = [
  'mulapin',
  'kudurru',
  'seleucid',
  'dendera',
  'farnese',
  'bethalpha',
  'sufi',
  'chartres',
  'prague',
  'tresriches',
  'bayer',
  'kepler',
  'ewer',
  'jaipur',
  'dunhuang',
  'suzhou',
  'tang',
  'cat',
] as const;
export type ArtifactId = (typeof ARTIFACT_IDS)[number];

/**
 * Ảnh đại diện của 12 cung. `card`: thẻ chòm sao Urania's Mirror (ra mắt năm 1824); `sky`: ảnh chụp bầu
 * trời thật của chòm cùng tên, tác giả vẽ thêm đường nối và tên chòm.
 */
export const SIGN_PHOTOS = SIGNS.map((sign) => ({
  sign,
  card: getPhoto('signs', `card-${sign}`),
  sky: getPhoto('signs', `sky-${sign}`),
}));
