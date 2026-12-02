import Link from 'next/link';

import { WFImage } from '../Wireframe';
import { SectionHeading } from './shared';

export function WorkGridBlock(props: any) {
  const { eyebrowNum = '02', eyebrowLabel = 'Selected Work', heading, caseStudies = [] } = props;
  const featured = caseStudies[0];
  const rest = caseStudies.slice(1, 3);
  if (!featured) return null;

  return (
    <section className="section-y bg-ink text-on-ink">
      <div className="shell">
        <SectionHeading
          num={eyebrowNum}
          label={eyebrowLabel}
          heading={heading}
          onInk
          action={{
            href: '/work',
            label: `${String(caseStudies.length).padStart(2, '0')} case studies`,
          }}
        />

        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-3">
          {/* Featured */}
          <Link
            href={`/work/${featured.slug}`}
            className="group rule-on-ink p-6 flex flex-col text-on-ink no-underline min-h-[440px] hover:border-[color:var(--color-paper)] transition-colors"
          >
            <WFImage height={220} caption="[ hero shot ]" image={featured.cover} onInk />
            <div className="flex justify-between t-meta text-on-ink-dim mt-5">
              <span>CASE_01</span>
              <span>{featured.tagline || 'FEATURED'}</span>
            </div>
            <div className="font-hand text-[32px] leading-[1.1] font-bold mt-2.5 group-hover:text-accent-light transition-colors">
              {featured.title}
            </div>
            {featured.summary && (
              <p className="text-[13.5px] leading-[1.6] text-on-ink-soft mt-2 max-w-xl">{featured.summary}</p>
            )}
            {featured.metrics?.length > 0 && (
              <div className="flex gap-x-12 gap-y-6 mt-auto pt-8 flex-wrap">
                {featured.metrics.slice(0, 3).map((m: any, i: number) => (
                  <div key={m._key || i}>
                    <div className="font-hand text-[32px] leading-none font-bold">{m.value}</div>
                    <div className="t-meta text-on-ink-dim mt-1.5">{m.label}</div>
                  </div>
                ))}
              </div>
            )}
          </Link>

          {/* Stack of 2 */}
          <div className="grid grid-rows-2 gap-3">
            {rest.map((cs: any, i: number) => (
              <Link
                key={cs._id}
                href={`/work/${cs.slug}`}
                className="group rule-on-ink p-5 flex gap-5 text-on-ink no-underline min-h-[210px] hover:border-[color:var(--color-paper)] transition-colors"
              >
                <div className="w-[96px] shrink-0 sm:w-[140px]">
                  <WFImage height="100%" caption="[ shot ]" image={cs.cover} onInk />
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <div className="t-meta text-on-ink-dim">
                    CASE_{String(i + 2).padStart(2, '0')}
                  </div>
                  <div className="font-hand text-[24px] leading-[1.12] font-bold mt-2 group-hover:text-accent-light transition-colors">
                    {cs.title}
                  </div>
                  {cs.summary && (
                    <p className="text-[12.5px] leading-[1.5] text-on-ink-soft mt-1.5 line-clamp-2">
                      {cs.summary}
                    </p>
                  )}
                  <div className="mt-auto t-meta text-on-ink-dim group-hover:text-on-ink transition-colors">
                    READ →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
