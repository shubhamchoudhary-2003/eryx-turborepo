import { PortableText } from '@/sanity/portableText';

import { SectionHeading } from './shared';

/**
 * Native `<details>` — keyboard accessible and works without JS, so this stays
 * a server component.
 */
export function FaqBlock(props: any) {
  const { eyebrowNum, eyebrowLabel, heading, items = [], onInk } = props;
  if (!items.length) return null;

  return (
    <div className="shell">
      <SectionHeading num={eyebrowNum} label={eyebrowLabel} heading={heading} onInk={onInk} />
      <div className="max-w-[860px]">
        {items.map((item: any, i: number) => (
          <details
            key={item._key || i}
            className={`group border-t-[1.5px] border-dashed ${
              onInk ? 'border-[color:var(--color-line-on-ink)]' : 'border-rule'
            } ${i === items.length - 1 ? 'border-b-[1.5px]' : ''}`}
          >
            <summary className="flex items-start gap-5 py-6 cursor-pointer list-none marker:hidden [&::-webkit-details-marker]:hidden">
              <span className={`t-meta mt-1.5 shrink-0 ${onInk ? 'text-on-ink-dim' : ''}`}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="t-h3 flex-1 group-hover:text-accent transition-colors">
                {item.question}
              </span>
              <span
                className="text-accent font-mono-brand text-[18px] leading-none mt-1.5 shrink-0 transition-transform group-open:rotate-45"
                aria-hidden
              >
                +
              </span>
            </summary>
            <div
              className={`pb-7 pl-[calc(2ch+1.25rem)] pr-10 t-body ${
                onInk ? 'text-on-ink-soft' : 'text-ink-soft'
              } [&>p:first-child]:mt-0`}
            >
              <PortableText value={item.answer} />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
