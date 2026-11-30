import { type Photo, PHOTO_WIDTHS } from '@science/photos';

import { BASE_PATH } from './elements';

export type { Photo } from '@science/photos';
export { findPhoto, getPhoto, PHOTO_WIDTHS, PHOTOS } from '@science/photos';

/** Ảnh tự host (chép từ packages/photos/images bởi sync-data) */
export const photoUrl = (p: Photo, size: keyof typeof PHOTO_WIDTHS) =>
  `${BASE_PATH}/images/photos/${p.set}/${p.id}-${PHOTO_WIDTHS[size]}.webp`;
