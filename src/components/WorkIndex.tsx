'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { WFImage } from './Wireframe';

const FILTERS = ['ALL', 'E-COMM', 'SAAS', 'B2B', 'AI', 'ADMIN'] as const;
type Filter = (typeof FILTERS)[number];

export function WorkIndex({ items }: { items: any[] }) {
  const [filter, setFilter] = useState<Filter>('ALL');
  const filtered = useMemo(() => {
    if (filter === 'ALL') return items;
    return items.filter((i) => (i.category || '').toUpperCase() === filter);
  }, [items, filter]);

  return (
    <>
      {/* Filter pills — dashed border, active = solid ink */}
      <div className="shell pt-4 flex flex-wrap gap-2 pb-4">
        {FILTERS.map((f) => {
          const active = f === filter;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`font-mono-brand text-[11px] tracking-[0.08em] uppercase px-3 py-1.5 rounded-full transition-colors ${
                active
                  ? 'bg-ink text-paper'
                  : 'border border-dashed border-[#6B6558]/70 text-ink hover:border-ink'
              }`}
              style={!active ? { borderStyle: 'dashed', borderWidth: '1.5px' } : undefined}
            >
              {f}
            </button>
          );
        })}
      </div>

      <div className="shell pb-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((cs, i) => (
          <Link
            key={cs._id}
            href={`/work/${cs.slug}`}
            className="block no-underline text-inherit group"
          >
            <WFImage height={180} caption="[ image ]" />
            <div className="mt-2.5 flex justify-between font-mono-brand text-[10.5px] tracking-[0.08em] uppercase text-muted">
              <span>CASE_{String(i + 1).padStart(2, '0')}</span>
              <span>{cs.category || ''}</span>
            </div>
            <div className="mt-1 font-display text-[20px] leading-[1.15] tracking-[-0.01em]">
              {cs.title}
            </div>
            {cs.summary && (
              <div className="mt-0.5 text-[13px] text-ink/75 line-clamp-2">{cs.summary}</div>
            )}
          </Link>
        ))}
      </div>
    </>
  );
}
