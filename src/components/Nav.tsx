import Link from 'next/link';
import { sanityFetch } from '@/sanity/client';
import { headerQuery } from '@/sanity/queries';
import { BrandMark } from './BrandMark';

/** Used until someone fills in the Header singleton in the Studio. */
const FALLBACK_LINKS = [
  { number: '01', label: 'Services', href: '/services' },
  { number: '02', label: 'Work', href: '/work' },
  { number: '03', label: 'Process', href: '/process' },
  { number: '04', label: 'About', href: '/about' },
  { number: '05', label: 'Blog', href: '/blog' },
  { number: '06', label: 'Pricing', href: '/pricing' },
  { number: '07', label: 'Careers', href: '/careers' },
];

export async function Nav({ active }: { active?: string }) {
  const header = await sanityFetch<any>({ query: headerQuery });
  const links = header?.links?.length ? header.links : FALLBACK_LINKS;
  const cta = header?.cta?.label ? header.cta : { label: 'Contact', href: '/contact' };

  return (
    <nav
      className="bg-paper sticky top-0 z-40 backdrop-blur-sm"
      style={{ borderBottom: '1.5px dashed #6B6558' }}
    >
      <div className="shell flex items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-2.5 text-ink no-underline">
          <BrandMark size={24} />
          <span className="font-mono-brand text-[12px] font-semibold tracking-[0.08em]">ERYX</span>
        </Link>

        <div className="hidden md:flex gap-1">
          {links.map((l: any) => {
            const slug = l.href?.replace(/^\//, '').split('/')[0];
            const isActive = active && slug === active;
            const label = (l.label || '').toUpperCase();
            return (
              <Link
                key={l.label}
                href={l.href}
                className={`font-mono-brand text-[11px] tracking-[0.08em] px-2.5 py-2 no-underline transition-colors ${
                  isActive ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                [ {label} ]
              </Link>
            );
          })}
        </div>

        <Link
          href={cta.href}
          className="font-mono-brand text-[11px] font-semibold text-ink py-2 px-3 tracking-[0.08em] inline-flex items-center gap-1.5 no-underline hover:bg-ink hover:text-paper transition-colors"
          style={{ border: '1.5px dashed #6B6558', borderRadius: 3 }}
        >
          <span>{`>_>>>`}</span>
          {(cta.label || 'CONTACT').toUpperCase()}
        </Link>
      </div>
    </nav>
  );
}
