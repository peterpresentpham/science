import { Link } from '@/i18n/navigation';
import { SITE_NAME } from '@/lib/seo';

import { LocaleSwitcher } from './LocaleSwitcher';
import { NavLinks } from './NavLinks';
import { SearchButton } from './SearchButton';
import { ThemeToggle } from './ThemeToggle';

function Logo() {
  // Biểu tượng nguyên tử: chung cho mọi mảng (cùng hình với icon.svg), nền theo màu nhấn của mảng
  return (
    <span className="relative flex size-9 items-center justify-center rounded-[10px] bg-accent shadow-[0_0_18px_-4px_var(--accent)]">
      <svg viewBox="0 0 64 64" className="size-7" aria-hidden>
        <g fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="3">
          <circle cx="32" cy="32" r="13" />
          <circle cx="32" cy="32" r="23" />
        </g>
        <circle cx="32" cy="32" r="6.5" fill="#ff8a4c" />
        <g fill="#8fd8ff">
          <circle cx="41.2" cy="22.8" r="4" />
          <circle cx="22.8" cy="41.2" r="4" />
          <circle cx="55" cy="32" r="4" />
          <circle cx="9" cy="32" r="4" />
        </g>
      </svg>
    </span>
  );
}

export function SiteHeader({ locale }: { locale: string }) {
  const name = SITE_NAME[locale as keyof typeof SITE_NAME] ?? SITE_NAME.vi;
  return (
    <header className="site-header sticky top-0 z-30 px-3 pt-3">
      <div className="hud-rail relative mx-auto flex h-14 max-w-[92rem] items-center justify-between gap-4 rounded-2xl border border-border bg-surface/70 px-3 shadow-card backdrop-blur-xl">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Logo />
          <span className="font-display text-lg font-semibold tracking-wide whitespace-nowrap uppercase max-[419px]:sr-only">
            {name}
          </span>
        </Link>
        <nav className="flex items-center gap-1.5">
          <NavLinks />
          <SearchButton />
          <LocaleSwitcher />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
