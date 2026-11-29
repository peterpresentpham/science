import { ExternalLink, Info } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

/** Chân trang chung của các trang hệ miễn dịch: lời nhắc sức khoẻ, bản nháp, nguồn */
export async function ImmunityFooter({
  sources,
}: {
  sources: readonly { title: string; href: string }[];
}) {
  const t = await getTranslations('biology.immunity');
  return (
    <footer className="space-y-4 border-t border-border pt-6 text-sm">
      <p className="flex max-w-3xl gap-2 text-muted">
        <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <span>
          {t('disclaimer')} {t('draft')}
        </span>
      </p>
      <div className="space-y-1.5">
        <h2 className="font-medium">{t('sourcesTitle')}</h2>
        <ul className="space-y-1 text-muted">
          {sources.map((s) => (
            <li key={s.href}>
              <a
                href={s.href}
                className="inline-flex items-center gap-1 hover:text-fg hover:underline"
                rel="noopener noreferrer"
                target="_blank"
              >
                {s.title}
                <ExternalLink className="size-3 shrink-0" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

export const OPENSTAX_IMMUNE = {
  title: 'OpenStax, Anatomy and Physiology 2e, ch. 21: The Lymphatic and Immune System',
  href: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/21-introduction',
};
