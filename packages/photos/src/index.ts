import artifacts from '../data/artifacts.json' with { type: 'json' };
import cells from '../data/cells.json' with { type: 'json' };
import compounds from '../data/compounds.json' with { type: 'json' };
import galaxy from '../data/galaxy.json' with { type: 'json' };
import particles from '../data/particles.json' with { type: 'json' };
import plants from '../data/plants.json' with { type: 'json' };
import signs from '../data/signs.json' with { type: 'json' };
import sizes from '../data/sizes.json' with { type: 'json' };

/**
 * Ảnh thật tự host (Wikimedia Commons, iNaturalist), đã đối chiếu giấy phép với nguồn khi tải.
 * Chỉ import ở server component để danh sách ghi công không vào JS của trang.
 */
export const PHOTO_LICENSES: Readonly<Record<string, string | null>> = {
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  'Public domain': null,
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
};

/** Cạnh dài của hai bản ảnh; bản lớn có thể nhỏ hơn nếu ảnh gốc nhỏ */
export const PHOTO_WIDTHS = { small: 480, large: 1200 } as const;

type Entry = {
  /** Slug cây, tế bào, hạt; CID của hợp chất */
  id: string;
  file?: string;
  inaturalist?: { observation: number; photo: number };
  author: string;
  license: string;
  /** Điều cần biết khi xem ảnh, ví dụ loài cụ thể hay dạng ngậm nước */
  note?: { vi: string; en: string };
};

const LISTS = {
  artifacts,
  cells,
  compounds,
  galaxy,
  particles,
  plants,
  signs,
} satisfies Record<string, readonly Entry[]>;
export type PhotoSet = keyof typeof LISTS;

export type Photo = {
  set: PhotoSet;
  id: string;
  author: string;
  license: string;
  licenseUrl: string | null;
  /** Trang gốc của ảnh */
  sourceUrl: string;
  /** Kích thước bản lớn */
  w: number;
  h: number;
  note?: { vi: string; en: string };
};

const sizeOf: Readonly<Record<string, { file: string; w: number; h: number }>> = sizes;

function toPhoto(set: PhotoSet, e: Entry): Photo {
  const size = sizeOf[`${set}/${e.id}`];
  if (size?.file !== (e.file ?? `inaturalist:${e.inaturalist?.photo}`))
    throw new Error(`Thiếu ảnh "${set}/${e.id}": chạy pnpm --filter @science/photos images`);
  const licenseUrl = PHOTO_LICENSES[e.license];
  if (licenseUrl === undefined) throw new Error(`Giấy phép không được phép: ${e.license}`);
  return {
    set,
    id: e.id,
    author: e.author,
    license: e.license,
    licenseUrl,
    sourceUrl: e.file
      ? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(e.file.replaceAll(' ', '_'))}`
      : `https://www.inaturalist.org/photos/${e.inaturalist!.photo}`,
    w: size.w,
    h: size.h,
    note: e.note,
  };
}

export const PHOTO_SETS = Object.keys(LISTS) as PhotoSet[];

export const PHOTOS = Object.fromEntries(
  PHOTO_SETS.map((set) => [set, (LISTS[set] as readonly Entry[]).map((e) => toPhoto(set, e))])
) as unknown as Readonly<Record<PhotoSet, readonly Photo[]>>;

/** Ảnh có thể không có (tế bào, hạt, hợp chất chưa tìm được ảnh phù hợp) */
export const findPhoto = (set: PhotoSet, id: string): Photo | undefined =>
  PHOTOS[set].find((p) => p.id === id);

/** Ảnh bắt buộc phải có */
export function getPhoto(set: PhotoSet, id: string): Photo {
  const p = findPhoto(set, id);
  if (!p) throw new Error(`Không có ảnh "${set}/${id}"`);
  return p;
}
