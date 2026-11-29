import { ExternalLink, Info } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

/** Chân trang của mảng Thiên văn: nguồn dữ liệu, ghi chú bản nháp, danh sách nguồn */
export async function AstroFooter({
  sources,
}: {
  sources: readonly { title: string; href: string }[];
}) {
  const t = await getTranslations('astronomy.footer');
  return (
    <footer className="space-y-4 border-t border-border pt-6 text-sm">
      <p className="flex max-w-3xl gap-2 text-muted">
        <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <span>
          {t('data')} {t('draft')}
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

/** Lưới thẻ "điều ít ai biết": `ns` chứa `factsTitle` và `facts.<id>.{title,text}` */
export async function FactCards({ ns, ids }: { ns: string; ids: readonly string[] }) {
  const t = await getTranslations(ns);
  return (
    <section className="space-y-4">
      <h2 className="font-display text-2xl font-semibold">{t('factsTitle')}</h2>
      <ul className="grid gap-3 md:grid-cols-2">
        {ids.map((id) => (
          <li
            key={id}
            className="space-y-1.5 rounded-2xl border border-border bg-surface p-5 shadow-card"
          >
            <h3 className="font-display text-lg font-semibold">{t(`facts.${id}.title`)}</h3>
            <p className="text-muted">{t(`facts.${id}.text`)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
