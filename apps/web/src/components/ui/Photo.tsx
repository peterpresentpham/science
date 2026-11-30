import { useTranslations } from 'next-intl';

import { cn } from '@/lib/format';
import { type Photo, PHOTO_WIDTHS, photoUrl } from '@/lib/photos';

/** Ảnh thật đã nén sẵn, hai cỡ. Chỉ dùng ở server component để danh sách ảnh không vào JS của trang. */
export function PhotoImg({
  photo,
  alt,
  sizes,
  className,
}: {
  photo: Photo;
  alt: string;
  sizes: string;
  className?: string;
}) {
  // Bản nhỏ giới hạn cạnh dài 480 px, nên bề rộng thật tuỳ tỉ lệ ảnh
  const scale = PHOTO_WIDTHS.small / Math.max(photo.w, photo.h);
  const smallW = Math.round(photo.w * Math.min(scale, 1));
  return (
    // eslint-disable-next-line @next/next/no-img-element -- site tĩnh, ảnh đã được nén sẵn
    <img
      src={photoUrl(photo, 'large')}
      srcSet={`${photoUrl(photo, 'small')} ${smallW}w, ${photoUrl(photo, 'large')} ${photo.w}w`}
      sizes={sizes}
      width={photo.w}
      height={photo.h}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}

/** Ảnh bấm vào để mở bản lớn */
export function PhotoLink({
  label,
  linkClassName,
  ...img
}: Parameters<typeof PhotoImg>[0] & {
  /** Tên dùng cho trình đọc màn hình, mặc định là `alt` */
  label?: string;
  linkClassName?: string;
}) {
  const t = useTranslations('photo');
  return (
    <a
      href={photoUrl(img.photo, 'large')}
      target="_blank"
      rel="noreferrer"
      aria-label={t('open', { caption: label ?? img.alt })}
      className={cn(
        'block overflow-hidden rounded-2xl border border-border bg-surface-2 outline-none focus-visible:ring-2 focus-visible:ring-ring',
        linkClassName
      )}
    >
      <PhotoImg {...img} />
    </a>
  );
}

/** Ghi công: tác giả (dẫn tới trang gốc) và giấy phép */
export function PhotoCredit({ photo }: { photo: Photo }) {
  const t = useTranslations('photo');
  return (
    <span className="text-xs [overflow-wrap:anywhere] text-muted">
      {t('by')}{' '}
      <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="hover:underline">
        {photo.author}
      </a>
      {', '}
      {photo.licenseUrl ? (
        <a href={photo.licenseUrl} target="_blank" rel="noreferrer" className="hover:underline">
          {photo.license}
        </a>
      ) : (
        photo.license
      )}
    </span>
  );
}

/** Ảnh kèm ghi chú (nếu có) và ghi công */
export function PhotoFigure({
  caption,
  locale,
  className,
  ...img
}: Parameters<typeof PhotoLink>[0] & { caption?: string; locale: 'vi' | 'en' }) {
  const text = [caption, img.photo.note?.[locale]].filter(Boolean).join(' ');
  return (
    <figure className="space-y-1">
      <PhotoLink {...img} className={className} />
      <figcaption className="text-xs text-muted">
        {text && <span className="block text-fg">{text}</span>}
        <PhotoCredit photo={img.photo} />
      </figcaption>
    </figure>
  );
}
