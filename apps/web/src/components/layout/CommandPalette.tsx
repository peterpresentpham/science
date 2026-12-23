'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { LENS_IDS, normalizeSearch } from '@science/data/lenses';
import { CornerDownLeft, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useDeferredValue, useMemo, useState } from 'react';

import { branchColor, cellAnchor, IMMUNE_CELLS } from '@/lib/bio';
import { compoundName, COMPOUNDS } from '@/lib/compounds';
import { categoryColor, ELEMENTS } from '@/lib/elements';
import { cn } from '@/lib/format';
import { kindColor, PARTICLES } from '@/lib/physics';
import { plantAnchor, PLANTS } from '@/lib/plants';
import { searchElements } from '@/lib/search';

const MAX_RESULTS = 8;

interface Item {
  id: string;
  href: string;
  title: string;
  subtitle: string;
  symbol?: string;
  color?: string;
}

/**
 * Bảng lệnh ⌘K: tìm nguyên tố (không dấu, theo tên/ký hiệu/số hiệu/công dụng) và đi tới trang.
 * Module này được nạp lười (chỉ khi mở lần đầu) để không làm nặng trang.
 */
export default function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const deferred = useDeferredValue(query);
  const lensNames = useMemo(
    () => Object.fromEntries(LENS_IDS.map((id) => [id, t(`lens.${id}.name`)])),
    [t]
  );

  const items: Item[] = useMemo(() => {
    const pages: Item[] = [
      { id: 'p:home', href: `/${locale}/`, title: t('meta.home'), subtitle: t('palette.page') },
      {
        id: 'p:table',
        href: `/${locale}/chemistry/`,
        title: t('nav.table'),
        subtitle: t('domains.chemistry.name'),
      },
      {
        id: 'p:physics',
        href: `/${locale}/physics/`,
        title: t('physics.hub.title'),
        subtitle: t('domains.physics.name'),
      },
      {
        id: 'p:particles',
        href: `/${locale}/physics/particles/`,
        title: t('physics.sm.title'),
        subtitle: t('domains.physics.name'),
      },
      {
        id: 'p:quantum',
        href: `/${locale}/physics/quantum/`,
        title: t('physics.quantum.title'),
        subtitle: t('domains.physics.name'),
      },
      {
        id: 'p:hadrons',
        href: `/${locale}/physics/hadrons/`,
        title: t('physics.builder.title'),
        subtitle: t('domains.physics.name'),
      },
      {
        id: 'p:higgs',
        href: `/${locale}/physics/higgs/`,
        title: t('physics.higgsHunt.title'),
        subtitle: t('domains.physics.name'),
      },
      {
        id: 'p:biology',
        href: `/${locale}/biology/`,
        title: t('biology.hub.title'),
        subtitle: t('domains.biology.name'),
      },
      {
        id: 'p:immunity',
        href: `/${locale}/biology/immunity/`,
        title: t('biology.immunity.title'),
        subtitle: t('nav.immunity'),
      },
      {
        id: 'p:immune-cells',
        href: `/${locale}/biology/immunity/cells/`,
        title: t('biology.cells.title'),
        subtitle: t('nav.immunity'),
      },
      {
        id: 'p:antibodies',
        href: `/${locale}/biology/immunity/antibodies/`,
        title: t('biology.antibody.title'),
        subtitle: t('nav.immunity'),
      },
      {
        id: 'p:herd',
        href: `/${locale}/biology/immunity/herd/`,
        title: t('biology.herd.title'),
        subtitle: t('nav.immunity'),
      },
      {
        id: 'p:blood-types',
        href: `/${locale}/biology/immunity/blood-types/`,
        title: t('biology.blood.title'),
        subtitle: t('nav.immunity'),
      },
      {
        id: 'p:astronomy',
        href: `/${locale}/astronomy/`,
        title: t('astronomy.hub.title'),
        subtitle: t('nav.astronomyHome'),
      },
      {
        id: 'p:solar-system',
        href: `/${locale}/astronomy/solar-system/`,
        title: t('astronomy.solar.title'),
        subtitle: t('astronomy.hub.title'),
      },
      {
        id: 'p:milky-way',
        href: `/${locale}/astronomy/milky-way/`,
        title: t('astronomy.galaxy.title'),
        subtitle: t('astronomy.hub.title'),
      },
      {
        id: 'p:eclipses',
        href: `/${locale}/astronomy/eclipses/`,
        title: t('astronomy.eclipse.title'),
        subtitle: t('astronomy.hub.title'),
      },
      {
        id: 'p:zodiac',
        href: `/${locale}/astronomy/zodiac/`,
        title: t('astronomy.zodiac.title'),
        subtitle: t('astronomy.hub.title'),
      },
      {
        id: 'p:zodiac-history',
        href: `/${locale}/astronomy/zodiac/history/`,
        title: t('astronomy.history.title'),
        subtitle: t('astronomy.hub.title'),
      },
      {
        id: 'p:zodiac-sky',
        href: `/${locale}/astronomy/zodiac/sky-today/`,
        title: t('astronomy.sky.title'),
        subtitle: t('astronomy.hub.title'),
      },
      {
        id: 'p:zodiac-tests',
        href: `/${locale}/astronomy/zodiac/astrology-tests/`,
        title: t('astronomy.tests.title'),
        subtitle: t('astronomy.hub.title'),
      },
      {
        id: 'p:disorders',
        href: `/${locale}/biology/immunity/disorders/`,
        title: t('biology.disorders.title'),
        subtitle: t('nav.immunity'),
      },
      {
        id: 'p:myths',
        href: `/${locale}/biology/immunity/myths/`,
        title: t('biology.myths.title'),
        subtitle: t('nav.immunity'),
      },
      {
        id: 'p:immune-memory',
        href: `/${locale}/biology/immunity/memory/`,
        title: t('biology.memory.title'),
        subtitle: t('nav.immunity'),
      },
      {
        id: 'p:plants',
        href: `/${locale}/biology/plants/`,
        title: t('plants.hub.title'),
        subtitle: t('nav.plants'),
      },
      {
        id: 'p:leaf-colors',
        href: `/${locale}/biology/plants/leaf-colors/`,
        title: t('plants.leaf.title'),
        subtitle: t('nav.plants'),
      },
      {
        id: 'p:photosynthesis',
        href: `/${locale}/biology/plants/photosynthesis/`,
        title: t('plants.photo.title'),
        subtitle: t('nav.plants'),
      },
      {
        id: 'p:plant-care',
        href: `/${locale}/biology/plants/care/`,
        title: t('plants.care.title'),
        subtitle: t('nav.plants'),
      },
      {
        id: 'p:terrarium',
        href: `/${locale}/biology/plants/terrarium/`,
        title: t('plants.jar.title'),
        subtitle: t('nav.plants'),
      },
      {
        id: 'p:compare',
        href: `/${locale}/chemistry/compare/`,
        title: t('compare.title'),
        subtitle: t('palette.page'),
      },
      ...(['molar-mass', 'balance', 'trends', 'solubility', 'activity'] as const).map((route) => {
        const id = route === 'molar-mass' ? 'molar' : route;
        return {
          id: `p:${route}`,
          href: `/${locale}/chemistry/tools/${route}/`,
          title: t(`tools.${id}.title`),
          subtitle: t('tools.hub.title'),
        };
      }),
      {
        id: 'p:compound',
        href: `/${locale}/chemistry/compound/`,
        title: t('compound.indexTitle'),
        subtitle: t('palette.page'),
      },
      {
        id: 'p:credits',
        href: `/${locale}/credits/`,
        title: t('credits.title'),
        subtitle: t('palette.page'),
      },
    ];
    const q = deferred.trim();
    const els = (q ? searchElements(ELEMENTS, q, lensNames) : []).slice(0, MAX_RESULTS);
    const elItems = els.map<Item>((e) => ({
      id: `e:${e.z}`,
      href: `/${locale}/chemistry/element/${e.slug}/`,
      title: locale === 'vi' ? e.name.vi : e.name.en,
      subtitle: e.hook ? (locale === 'vi' ? e.hook.vi : e.hook.en) : `${e.z}`,
      symbol: e.symbol,
      color: categoryColor(e.category),
    }));
    // Hợp chất đã tuyển: khớp tên (không dấu) hoặc công thức
    const nq = normalizeSearch(q);
    const compoundItems: Item[] = nq
      ? COMPOUNDS.filter(
          (c) =>
            c.formula.toLowerCase() === q.toLowerCase() ||
            normalizeSearch(`${c.vi ?? ''} ${c.en}`).includes(nq)
        )
          .slice(0, 5)
          .map((c) => ({
            id: `c:${c.cid}`,
            href: `/${locale}/chemistry/compound/${c.cid}/`,
            title: compoundName(c, locale),
            subtitle: c.formula,
          }))
      : [];
    // Hạt cơ bản: khớp tên (không dấu), slug hoặc ký hiệu
    const particleItems: Item[] = nq
      ? PARTICLES.filter(
          (p) =>
            p.symbol.toLowerCase() === q.toLowerCase() ||
            normalizeSearch(`${p.name.vi} ${p.name.en} ${p.slug}`).includes(nq)
        )
          .slice(0, 5)
          .map((p) => ({
            id: `q:${p.slug}`,
            href: `/${locale}/physics/particle/${p.slug}/`,
            title: locale === 'vi' ? p.name.vi : p.name.en,
            subtitle: t(`physics.sm.kind.${p.kind}`),
            symbol: p.symbol,
            color: kindColor(p.kind),
          }))
      : [];
    // Tế bào miễn dịch: mở thẻ của tế bào trên trang hệ miễn dịch
    const cellItems: Item[] = nq
      ? IMMUNE_CELLS.filter((c) =>
          normalizeSearch(`${c.name.vi} ${c.name.en} ${c.short ?? ''} ${c.slug}`).includes(nq)
        )
          .slice(0, 4)
          .map((c) => ({
            id: `c:${c.slug}`,
            href: `/${locale}/biology/immunity/cells/#${cellAnchor(c.slug)}`,
            title: c.name[locale === 'vi' ? 'vi' : 'en'],
            subtitle: t(`biology.branch.${c.branch}.name`),
            color: branchColor(c.branch),
          }))
      : [];
    // Cây cảnh: theo tên Việt, tên Anh hoặc tên khoa học
    const plantItems: Item[] = nq
      ? PLANTS.filter((p) =>
          normalizeSearch(`${p.name.vi} ${p.name.en} ${p.scientific} ${p.slug}`).includes(nq)
        )
          .slice(0, 4)
          .map((p) => ({
            id: `pl:${p.slug}`,
            href: `/${locale}/biology/plants/#${plantAnchor(p.slug)}`,
            title: p.name[locale === 'vi' ? 'vi' : 'en'],
            subtitle: p.scientific,
          }))
      : [];
    const pageItems = q
      ? pages.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()))
      : pages;
    return [
      ...elItems,
      ...compoundItems,
      ...particleItems,
      ...cellItems,
      ...plantItems,
      ...pageItems,
    ];
  }, [deferred, lensNames, locale, t]);

  const current = Math.min(active, Math.max(items.length - 1, 0));
  const go = (item: Item | undefined) => {
    if (!item) return;
    // router tự thêm basePath; href đã có locale
    onOpenChange(false);
    router.push(item.href);
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) {
          setQuery('');
          setActive(0);
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-[12vh] left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-surface shadow-float outline-none"
        >
          <Dialog.Title className="sr-only">{t('palette.title')}</Dialog.Title>
          <div className="flex items-center gap-2 border-b border-border px-4">
            <Search className="size-4 shrink-0 text-muted" aria-hidden />
            <input
              autoFocus
              role="combobox"
              aria-expanded
              aria-controls="palette-results"
              aria-activedescendant={items[current] ? `palette-${items[current].id}` : undefined}
              aria-label={t('search.label')}
              value={query}
              placeholder={t('palette.placeholder')}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActive((current + 1) % Math.max(items.length, 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActive((current - 1 + items.length) % Math.max(items.length, 1));
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  go(items[current]);
                }
              }}
              className="h-12 flex-1 bg-transparent text-base outline-none"
            />
            <kbd className="rounded border border-border px-1.5 font-mono text-[0.65rem] text-muted">
              Esc
            </kbd>
          </div>
          <ul id="palette-results" role="listbox" className="max-h-[60vh] overflow-y-auto p-1.5">
            {items.length === 0 && (
              <li className="px-3 py-6 text-center text-sm text-muted">{t('search.empty')}</li>
            )}
            {items.map((it, i) => (
              <li
                key={it.id}
                id={`palette-${it.id}`}
                role="option"
                aria-selected={i === current}
                onMouseMove={() => setActive(i)}
                onClick={() => go(it)}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2',
                  i === current && 'bg-surface-2'
                )}
              >
                <span
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border font-display font-semibold"
                  style={it.color ? { borderColor: it.color } : undefined}
                >
                  {it.symbol ?? '→'}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{it.title}</span>
                  <span className="block truncate text-xs text-muted">{it.subtitle}</span>
                </span>
                {i === current && <CornerDownLeft className="size-3.5 text-muted" aria-hidden />}
              </li>
            ))}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
