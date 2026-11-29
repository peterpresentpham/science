'use client';

import { ChevronDown, Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type RefObject, useEffect, useId, useRef, useState } from 'react';

import { Link, usePathname } from '@/i18n/navigation';
import { domainOf, DOMAINS, isActiveHref, type NavItem, SHARED_NAV } from '@/lib/domains';
import { cn } from '@/lib/format';

/** Đóng bảng khi bấm Esc, bấm ra ngoài hoặc đổi trang. */
function usePopover(pathname: string, box: RefObject<HTMLElement | null>) {
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  // Đổi trang thì đóng (cập nhật state ngay trong lúc render, không cần effect)
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [open, box]);
  return [open, setOpen] as const;
}

const pill =
  'rounded-full px-3 py-1.5 text-sm whitespace-nowrap text-muted outline-none hover:bg-surface-2 hover:text-fg focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-fg';
const row =
  'block rounded-xl px-3 py-2 text-sm whitespace-nowrap outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-surface-2 aria-[current=page]:font-semibold';

function NavList({
  items,
  pathname,
  className,
}: {
  items: readonly NavItem[];
  pathname: string;
  className: string;
}) {
  const t = useTranslations('nav');
  return (
    <>
      {items.map(({ href, key }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={isActiveHref(pathname, href) ? 'page' : undefined}
            className={className}
          >
            {t(key)}
          </Link>
        </li>
      ))}
    </>
  );
}

/** Mục "Thêm": các trang phụ của mảng đang xem và các trang dùng chung. */
function MoreMenu({
  groups,
  pathname,
}: {
  groups: Array<[string, readonly NavItem[]]>;
  pathname: string;
}) {
  const t = useTranslations('nav');
  const box = useRef<HTMLLIElement>(null);
  const [open, setOpen] = usePopover(pathname, box);
  const id = useId();
  const childActive = groups.some(([, items]) => items.some((i) => isActiveHref(pathname, i.href)));
  return (
    <li ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={cn(pill, 'flex items-center gap-1', childActive && 'text-fg')}
      >
        {t('more')}
        <ChevronDown
          className={cn('size-3.5 transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>
      {open && (
        <div
          id={id}
          className="absolute top-[calc(100%+0.75rem)] right-0 z-40 w-60 space-y-2 rounded-2xl border border-border bg-surface p-1.5 shadow-card"
        >
          {groups.map(([label, items]) => (
            <div key={label}>
              <p className="px-3 pt-1 pb-0.5 font-mono text-[0.65rem] tracking-wide text-muted uppercase">
                {label}
              </p>
              <ul>
                <NavList items={items} pathname={pathname} className={row} />
              </ul>
            </div>
          ))}
        </div>
      )}
    </li>
  );
}

/**
 * Điều hướng chính, theo mảng khoa học (xem `lib/domains.ts`).
 * - Từ 1280px: bộ chuyển mảng (Hoá học · Vật lý), các trang chính của mảng đang xem, mục "Thêm".
 *   Ở trang chủ và trang dùng chung: hiện các trang dùng chung (Học, Bài học, Dòng thời gian).
 * - Dưới 1280px: nút Menu mở bảng liệt kê đủ mọi trang, chia nhóm theo mảng.
 */
export function NavLinks() {
  const t = useTranslations('nav');
  const td = useTranslations('domains');
  const pathname = usePathname();
  const domain = domainOf(pathname);
  const panelBox = useRef<HTMLDivElement>(null);
  const [open, setOpen] = usePopover(pathname, panelBox);
  const id = useId();

  const primary = domain ? domain.nav.filter((i) => i.primary) : SHARED_NAV;
  const groups: Array<[string, readonly NavItem[]]> = domain
    ? [
        [td(`${domain.id}.name`), domain.nav.filter((i) => !i.primary)],
        [t('shared'), SHARED_NAV],
      ]
    : [];
  const moreGroups = groups.filter(([, items]) => items.length > 0);

  return (
    <>
      <div className="hidden items-center gap-2 xl:flex">
        <ul
          aria-label={t('domains')}
          className="flex items-center gap-0.5 rounded-full border border-border bg-surface-2/60 p-0.5"
        >
          {DOMAINS.map((d) => (
            <li key={d.id} data-domain={d.id}>
              <Link
                href={d.href}
                aria-current={domain?.id === d.id ? 'true' : undefined}
                className="block rounded-full px-3 py-1 text-sm whitespace-nowrap text-muted outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:bg-accent aria-[current=true]:text-white dark:aria-[current=true]:text-bg"
              >
                {td(`${d.id}.name`)}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="flex items-center gap-1">
          <NavList items={primary} pathname={pathname} className={pill} />
          {moreGroups.length > 0 && <MoreMenu groups={moreGroups} pathname={pathname} />}
        </ul>
      </div>

      <div ref={panelBox} className="xl:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={t('menu')}
          onClick={() => setOpen((o) => !o)}
          className="flex size-9 items-center justify-center rounded-full text-muted outline-none hover:bg-surface-2 hover:text-fg focus-visible:ring-2 focus-visible:ring-ring"
        >
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
        {open && (
          <div
            id={id}
            className="absolute inset-x-3 top-[calc(100%+0.5rem)] z-40 max-h-[calc(100dvh-6rem)] space-y-3 overflow-y-auto rounded-2xl border border-border bg-surface p-2 shadow-card sm:left-auto sm:w-80"
          >
            {[
              ...DOMAINS.map((d) => [td(`${d.id}.name`), d.nav, d.id] as const),
              [t('shared'), SHARED_NAV, null] as const,
            ].map(([label, items, did]) => (
              <div key={label} data-domain={did ?? undefined}>
                <p className="px-4 pt-1 pb-0.5 font-mono text-[0.65rem] tracking-wide text-accent uppercase">
                  {label}
                </p>
                <ul>
                  <NavList
                    items={items}
                    pathname={pathname}
                    className="block rounded-xl px-4 py-2.5 text-base outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-surface-2 aria-[current=page]:font-semibold"
                  />
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
