import Link from 'next/link';

import { SectionHeading } from './shared';

const COLS: Record<number, string> = {
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-2 lg:grid-cols-3',
  4: 'md:grid-cols-2 lg:grid-cols-4',
};

export function CardsBlock(props: any) {
  const { eyebrowNum, eyebrowLabel, heading, intro, columns = 3, items = [], onInk } = props;
  if (!items.length) return null;

  return (
    <div className="shell">
      <SectionHeading
        num={eyebrowNum}
        label={eyebrowLabel}
        heading={heading}
        intro={intro}
        onInk={onInk}
      />
      <div className={`grid grid-cols-1 ${COLS[columns] || COLS[3]} gap-3`}>
        {items.map((c: any, i: number) => {
          const inner = (
            <>
              <div className={`t-meta ${onInk ? 'text-on-ink-dim' : ''}`}>
                {c.label || String(i + 1).padStart(2, '0')}
              </div>
              <div className="mt-auto">
                <div className="font-hand text-[26px] leading-[1.12] font-bold">{c.title}</div>
                {c.body && (
                  <p className={`t-small mt-2.5 ${onInk ? 'text-on-ink-soft' : 'text-muted'}`}>
                    {c.body}
                  </p>
                )}
              </div>
              {c.link?.href && (
                <div className="mt-4 font-mono-brand text-[15px] text-muted group-hover:text-accent group-hover:translate-x-1 transition-all">
                  →
                </div>
              )}
            </>
          );

          const cls = `group p-6 min-h-[190px] flex flex-col no-underline ${
            onInk ? 'rule-on-ink text-on-ink hover:border-[color:var(--color-paper)]' : 'rule-interactive text-ink'
          }`;

          return c.link?.href ? (
            <Link key={c._key || i} href={c.link.href} className={cls}>
              {inner}
            </Link>
          ) : (
            <div key={c._key || i} className={cls}>
              {inner}
            </div>
          );
        })}
      </div>
    </div>
  );
}
