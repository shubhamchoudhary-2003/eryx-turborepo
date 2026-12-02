import Link from 'next/link';
import { sanityFetch } from '@/sanity/client';
import { headerQuery } from '@/sanity/queries';
import { BrandMark } from './BrandMark';
import { MobileMenu, type NavLink } from './MobileMenu';

/** Used until someone fills in the Header singleton in the Studio. */
const FALLBACK_LINKS: NavLink[] = [
  { number: '01', label: 'Services', href: '/services' },
  { number: '02', label: 'Work', href: '/work' },
  { number: '03', label: 'Process', href: '/process' },
  { number: '04', label: 'About', href: '/about' },
  { number: '05', label: 'Blog', href: '/blog' },
  { number: '06', label: 'Pricing', href: '/pricing' },
  { number: '07', label: 'Careers', href: '/careers' },
];

type HeaderDoc = {
  links?: NavLink[];
  cta?: { label?: string; href?: string };
} | null;

function slugOf(href: string): string {
  return href.replace(/^\//, '').split('/')[0];
}

export async function Nav({ active }: { active?: string }) {
  const header = await sanityFetch<HeaderDoc>({ query: headerQuery });
  const links = header?.links?.length ? header.links : FALLBACK_LINKS;
  const cta = {
    label: (header?.cta?.label || 'Contact').toUpperCase(),
    href: header?.cta?.href || '/contact',
  };
  const current = active ? links.find((l) => slugOf(l.href) === active) : undefined;

  return (
    <header className="sticky top-0 z-40 bg-paper">
      <nav className="flex h-[var(--spacing-nav)] items-stretch border-b border-line">
        <Link
          href="/"
          aria-label="Eryx — home"
          className="flex w-[var(--spacing-nav)] shrink-0 items-center justify-center border-r border-line text-ink no-underline lg:w-auto lg:gap-3 lg:px-6"
        >
          <BrandMark size={24} />
          <span className="hidden font-mono-brand text-[12px] font-semibold tracking-[0.18em] lg:inline">ERYX</span>
        </Link>

        <div className="hidden items-stretch lg:flex">
          {links.map((l) => {
            const isActive = active && slugOf(l.href) === active;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center px-4 font-mono-brand text-[12px] uppercase tracking-[0.18em] no-underline transition-colors xl:px-5 ${
                  isActive ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                <span className={isActive ? 'bg-ink px-2 py-1 text-paper' : ''}>{l.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex-1" />

        <MobileMenu links={links} active={active} cta={cta} />

        <Link
          href={cta.href}
          className="flex shrink-0 items-center bg-ink px-5 font-mono-brand text-[12px] font-semibold uppercase tracking-[0.18em] text-paper no-underline transition-colors hover:bg-ink-raised sm:px-8"
        >
          {cta.label}
        </Link>
      </nav>

      <div className="flex h-10 items-center justify-between gap-4 border-b border-line bg-paper px-4 font-mono-brand text-[11px] uppercase tracking-[0.18em] sm:h-12 sm:px-8 lg:px-12">
        <span className="truncate">
          <span className="text-muted-2">{current?.number || '00'} /</span>{' '}
          <span className="text-ink">{current?.label || (active === 'home' || !active ? 'Eryx Innovations Lab' : active)}</span>
        </span>
        <span className="hidden text-muted sm:inline">Digital product studio · Faridabad, IN</span>
      </div>
    </header>
  );
}
