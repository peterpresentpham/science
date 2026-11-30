import { useTranslations } from 'next-intl';

import { PhotoCredit, PhotoLink } from '@/components/ui/Photo';
import type { ArtifactId } from '@/lib/artifacts';
import { cn } from '@/lib/format';
import { getPhoto } from '@/lib/photos';

/** Ảnh thật của một hiện vật, kèm chú thích và ghi công. Bấm ảnh để mở bản lớn. */
export function ArtifactFigure({ id, className }: { id: ArtifactId; className?: string }) {
  const t = useTranslations('astronomy.history');
  const a = getPhoto('artifacts', id);
  const caption = t(`photos.${id}`);
  return (
    <figure className={cn('space-y-2', className)}>
      <PhotoLink
        photo={a}
        alt={caption}
        sizes="(min-width: 768px) 24rem, 100vw"
        className="mx-auto h-auto max-h-[28rem] w-full object-contain"
      />
      <figcaption className="space-y-0.5">
        <p className="text-sm text-fg">{caption}</p>
        <p>
          <PhotoCredit photo={a} />
        </p>
      </figcaption>
    </figure>
  );
}
