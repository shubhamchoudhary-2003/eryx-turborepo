import Link from 'next/link';
import { getPayload } from 'payload';
import config from '@payload-config';
import { BrandMark } from './BrandMark';

export async function Footer() {
  const payload = await getPayload({ config });
  const footer = await payload.findGlobal({ slug: 'footer', depth: 0 });
  const settings = await payload.findGlobal({ slug: 'siteSettings', depth: 0 });
  const columns = (footer as any)?.columns || [];
  const copyright =
    (footer as any)?.copyright ||
    `© ${new Date().getFullYear()} Eryx Innovations Lab · All rights reserved`;
  const email = (settings as any)?.contactEmail || 'shubham@eryxinnovationslab.com';

  return (
    <footer className="bg-ink text-paper pt-28 pb-10">
      <div className="shell">
        <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr_1fr_1fr] gap-14">
          {/* LEFT — mark + wordmark + address */}
          <div>
            <BrandMark size={36} />
            <div
              className="font-display text-[clamp(80px,9vw,120px)] leading-[0.9] mt-7"
              style={{ letterSpacing: '-0.01em' }}
            >
              Eryx<span style={{ color: '#E63946' }}>.</span>
            </div>
            <div className="font-mono-brand text-[11px] tracking-[0.06em] uppercase text-paper/55 mt-10 leading-[2]">
              Eryx Innovations Lab<br />
              J 62, Faridabad, India<br />
              <a
                href={`mailto:${email}`}
                className="text-paper/55 no-underline hover:text-paper"
              >
                {email}
              </a>
              <br />
              Mon–Fri · 10–19 IST
            </div>
          </div>

          {/* COLUMNS */}
          {columns.map((col: any, i: number) => (
            <div key={i} className="md:pt-2">
              <div className="font-mono-brand text-[11px] tracking-[0.08em] uppercase text-paper/55 mb-7">
                {col.title}
              </div>
              <ul className="list-none p-0 m-0 flex flex-col gap-4">
                {(col.links || []).map((l: any, j: number) => (
                  <li key={j}>
                    <Link
                      href={l.href}
                      className="font-mono-brand text-[13px] tracking-[0.02em] text-paper no-underline inline-flex items-center gap-3 hover:opacity-80"
                    >
                      <span style={{ color: '#E63946' }}>→</span>
                      <span>{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom rule + meta row */}
        <div className="mt-24 pt-6 border-t border-paper/15 flex flex-wrap justify-between gap-4 font-mono-brand text-[11px] tracking-[0.08em] uppercase text-paper/45">
          <span>{copyright}</span>
          <span>Built in Faridabad · Shipped worldwide</span>
        </div>
      </div>
    </footer>
  );
}
