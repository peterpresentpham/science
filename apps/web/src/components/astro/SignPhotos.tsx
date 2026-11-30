import { useTranslations } from 'next-intl';

import { PhotoCredit, PhotoImg, PhotoLink } from '@/components/ui/Photo';
import { Link } from '@/i18n/navigation';
import { SIGN_PHOTOS } from '@/lib/artifacts';

/** 12 cung bằng thẻ chòm sao Urania's Mirror; mỗi thẻ dẫn tới phần nguồn gốc của cung ở trang lịch sử */
export function SignGallery() {
  const t = useTranslations('astronomy');
  return (
    <div className="space-y-3">
      <ul
        aria-label={t('zodiac.galleryTitle')}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        {SIGN_PHOTOS.map(({ sign, card }) => (
          <li key={sign}>
            <Link
              href={`/astronomy/zodiac/history#sign-${sign}`}
              className="glow-hover group block h-full overflow-hidden rounded-2xl border border-border bg-surface shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex aspect-[4/3] items-center justify-center bg-surface-2 p-2">
                <PhotoImg
                  photo={card}
                  alt=""
                  sizes="(min-width: 1024px) 17rem, (min-width: 640px) 33vw, 50vw"
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="block px-3 py-2 font-display font-semibold">
                {t(`sign.${sign}`)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p>
        <PhotoCredit photo={SIGN_PHOTOS[0]!.card} />
      </p>
    </div>
  );
}

/** Hai ảnh của một cung trên thẻ ở trang lịch sử: thẻ Urania's Mirror và ảnh chụp bầu trời */
export function SignMedia({ photos }: { photos: (typeof SIGN_PHOTOS)[number] }) {
  const t = useTranslations('astronomy');
  const name = t(`sign.${photos.sign}`);
  return (
    <div className="grid grid-cols-2 gap-2">
      {(['card', 'sky'] as const).map((kind) => (
        <figure key={kind} className="space-y-1">
          <PhotoLink
            photo={photos[kind]}
            alt={t(`history.${kind}Alt`, { name })}
            sizes="(min-width: 1024px) 10rem, (min-width: 640px) 22vw, 45vw"
            linkClassName="rounded-xl"
            className="aspect-square h-auto w-full object-contain"
          />
          <figcaption className="text-xs text-muted">
            <span className="block text-fg">{t(`history.${kind}Label`)}</span>
            <PhotoCredit photo={photos[kind]} />
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
