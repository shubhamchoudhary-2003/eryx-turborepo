'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

import { WFImage } from './Wireframe';

const FILTERS = ['ALL', 'E-COMM', 'SAAS', 'B2B', 'AI', 'ADMIN'] as const;
type Filter = (typeof FILTERS)[number];

export function WorkIndex({ items }: { items: any[] }) {
  const [filter, setFilter] = useState<Filter>('ALL');

  /** Only offer a pill if something actually carries that category. */
  const available = useMemo(() => {
    const present = new Set(items.map((i) => (i.category || '').toUpperCase()));
    return FILTERS.filter((f) => f === 'ALL' || present.has(f));
  }, [items]);

  const filtered = useMemo(
    () => (filter === 'ALL' ? items : items.filter((i) => (i.category || '').toUpperCase() === filter)),
    [items, filter],
  );

  return (
    <>
      <div className="shell pt-5 flex flex-wrap gap-2 pb-6">
        {available.map((f) => {
          const active = f === filter;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f)}
              className={`font-mono-brand text-[11px] font-semibold tracking-[0.09em] uppercase px-3.5 py-2 rounded-full transition-colors ${
                active
                  ? 'bg-ink text-paper border-[1.5px] border-solid border-ink'
                  : 'border-[1.5px] border-dashed border-rule text-ink-soft hover:border-ink hover:text-ink'
              }`}
            >
              {f}
            </button>
          );
        })}
      </div>

      <div className="shell pb-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
        {filtered.map((cs, i) => (
          <Link
            key={cs._id}
            href={`/work/${cs.slug}`}
            className="block no-underline text-inherit group"
          >
            <WFImage height={210} caption="[ image ]" image={cs.cover} />
            <div className="mt-3.5 flex justify-between t-meta">
              <span>CASE_{String(i + 1).padStart(2, '0')}</span>
              <span className="text-accent">{cs.category || ''}</span>
            </div>
            <h2 className="t-h3 mt-1.5 m-0 group-hover:text-accent transition-colors">
              {cs.title}
            </h2>
            {cs.summary && <p className="t-small mt-2 text-muted line-clamp-2">{cs.summary}</p>}
          </Link>
        ))}

        {filtered.length === 0 && (
          <p className="t-small text-muted col-span-full py-12">No projects in this category yet.</p>
        )}
      </div>
    </>
  );
}
