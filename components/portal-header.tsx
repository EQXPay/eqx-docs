'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, BookOpen, Braces, FlaskConical, House, LayoutDashboard, Megaphone, Search } from 'lucide-react';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';

const sections = [
  { label: 'Home', href: '/', icon: House },
  { label: 'Guides', href: '/docs', icon: BookOpen },
  { label: 'Recipes', href: '/docs/recipes', icon: FlaskConical },
  { label: 'API reference', href: '/reference', icon: Braces },
  { label: 'Changelog', href: '/docs/changelog', icon: Megaphone },
];

function activeSection(path: string) {
  if (path === '/') return '/';
  if (path === '/docs/changelog') return path;
  if (path === '/docs/recipes' || path.startsWith('/docs/recipes/')) return '/docs/recipes';
  if (path === '/reference' || path.startsWith('/reference/')) return '/reference';
  if (path === '/docs' || path.startsWith('/docs/')) return '/docs';
}

export function PortalHeader() {
  const pathname = usePathname();
  const current = activeSection(pathname);
  const { setOpenSearch } = useSearchContext();

  return (
    <header className="eqx-portal-header">
      <a className="eqx-skip-link" href={pathname === '/' ? '#portal-main' : '#nd-page'}>Skip to content</a>
      <div className="eqx-header-top">
        <Link href="/" className="brand eqx-header-brand">
          <img src="/brand/eqx-mono-symbol.png" width="34" height="34" alt="" />
          EQX PAY <span>Developers</span>
        </Link>
        <button type="button" className="eqx-header-search" aria-label="Search documentation" onClick={() => setOpenSearch(true)}>
          <Search size={17} aria-hidden="true" />
          <span>Search docs</span>
          <kbd aria-hidden="true">⌘ K</kbd>
        </button>
        <div className="eqx-header-actions">
          <a className="eqx-dashboard-link" aria-label="Dashboard" title="Dashboard" href="https://omni.eqxpay.io">
            <span>Dashboard</span><ArrowUpRight className="eqx-dashboard-arrow" size={15} aria-hidden="true" />
            <LayoutDashboard className="eqx-dashboard-icon" size={17} aria-hidden="true" />
          </a>
          <ThemeSwitch className="eqx-header-theme" />
        </div>
      </div>
      <nav className="eqx-header-sections" aria-label="Documentation sections">
        {sections.map(({ label, href, icon: Icon }) => (
          <Link key={href} href={href} aria-current={current === href ? 'page' : undefined}>
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </header>
  );
}
