'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type NavLink = { number?: string; label: string; href: string };

export function MobileMenu({
  links,
  active,
  cta,
}: {
  links: NavLink[];
  active?: string;
  cta: { label: string; href: string };
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      root.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((v) => !v)}
        className="flex w-[var(--spacing-nav)] shrink-0 cursor-pointer items-center justify-center border-0 border-l border-line bg-transparent text-ink lg:hidden"
      >
        <span className="relative block h-3 w-5" aria-hidden>
          <span
            className={`absolute left-0 h-px w-5 bg-current transition-transform duration-200 ease-out ${
              open ? 'top-1.5 rotate-45' : 'top-0'
            }`}
          />
          <span
            className={`absolute left-0 h-px w-5 bg-current transition-transform duration-200 ease-out ${
              open ? 'top-1.5 -rotate-45' : 'top-3'
            }`}
          />
        </span>
      </button>

      <div
        id="mobile-menu"
        data-lenis-prevent
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[var(--spacing-nav)] z-40 overflow-y-auto overscroll-contain bg-paper lg:hidden"
      >
        <ul className="m-0 list-none p-0">
          {links.map((l, i) => {
            const isActive = active && l.href.replace(/^\//, '').split('/')[0] === active;
            return (
              <li key={l.href} className="border-b border-line">
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className="flex items-baseline gap-5 px-4 py-5 text-ink no-underline sm:px-8"
                >
                  <span className="w-6 font-mono-brand text-[11px] tracking-[0.18em] text-muted-2">
                    {l.number || String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`font-display text-[32px] leading-none ${isActive ? 'text-accent' : ''}`}
                  >
                    {l.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="p-4 sm:p-8">
          <Link href={cta.href} onClick={() => setOpen(false)} className="btn btn-primary w-full">
            {cta.label} <span aria-hidden>→</span>
          </Link>
          <p className="t-meta mt-6 text-center">Mon–Fri · 10–19 IST</p>
        </div>
      </div>
    </>
  );
}
