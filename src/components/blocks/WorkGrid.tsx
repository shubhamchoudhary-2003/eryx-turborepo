import { WFImage } from '../Wireframe';

export function WorkGridBlock(props: any) {
  const { eyebrowNum = '02', eyebrowLabel = 'Selected Work', heading, caseStudies = [] } = props;
  const featured = caseStudies[0];
  const rest = caseStudies.slice(1, 3);
  if (!featured) return null;

  const total = caseStudies.length;

  return (
    <section className="py-20 bg-ink text-paper">
      <div className="shell">
        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
          <div>
            <div className="font-mono-brand text-[10.5px] tracking-[0.08em] text-paper/55 mb-2 uppercase">
              [ {eyebrowNum} / {eyebrowLabel} ]
            </div>
            {heading && (
              <h2 className="font-hand text-[clamp(36px,5vw,64px)] leading-[1.05] m-0">
                {heading}
              </h2>
            )}
          </div>
          <a
            href="/work"
            className="font-mono-brand text-[11px] tracking-[0.08em] uppercase text-paper/60 hover:text-paper no-underline"
          >
            {String(total).padStart(2, '0')} CASE STUDIES →
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-3">
          {/* Featured */}
          <a
            href={`/work/${featured.slug}`}
            className="p-5 flex flex-col text-paper no-underline min-h-[420px]"
            style={{ border: '1.5px dashed rgba(244,241,234,0.4)', borderRadius: 3 }}
          >
            <WFImage
              height={200}
              caption="[ hero shot ]"
              style={{ borderColor: 'rgba(244,241,234,0.4)', color: 'rgba(244,241,234,0.6)' }}
            />
            <div className="flex justify-between font-mono-brand text-[10px] tracking-[0.08em] uppercase text-paper/55 mt-4">
              <span>CASE_01</span>
              <span>{featured.tagline || 'FEATURED'}</span>
            </div>
            <div className="font-hand text-[28px] leading-[1.15] mt-2">{featured.title}</div>
            {featured.summary && (
              <p className="text-[13px] text-paper/70 mt-1.5 leading-[1.5] max-w-xl">
                {featured.summary}
              </p>
            )}
            {featured.metrics && featured.metrics.length > 0 && (
              <div className="flex gap-8 mt-auto pt-5 flex-wrap">
                {featured.metrics.slice(0, 3).map((m: any, i: number) => (
                  <div key={i}>
                    <div className="font-hand text-[28px] leading-none">{m.value}</div>
                    <div className="font-mono-brand text-[10px] tracking-[0.06em] uppercase text-paper/60 mt-1">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </a>

          {/* Stack of 2 */}
          <div className="grid grid-rows-2 gap-3">
            {rest.map((cs: any, i: number) => (
              <a
                key={cs._id}
                href={`/work/${cs.slug}`}
                className="p-4 flex gap-4 text-paper no-underline min-h-[200px]"
                style={{ border: '1.5px dashed rgba(244,241,234,0.4)', borderRadius: 3 }}
              >
                <div style={{ width: 140, flexShrink: 0 }}>
                  <WFImage
                    height={'100%' as any}
                    caption="[ shot ]"
                    style={{
                      borderColor: 'rgba(244,241,234,0.4)',
                      color: 'rgba(244,241,234,0.6)',
                    }}
                  />
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <div className="font-mono-brand text-[10px] tracking-[0.08em] uppercase text-paper/55">
                    CASE_{String(i + 2).padStart(2, '0')}
                  </div>
                  <div className="font-hand text-[22px] leading-[1.15] mt-1.5">{cs.title}</div>
                  {cs.summary && (
                    <p className="text-[12px] text-paper/65 mt-1 leading-[1.45] line-clamp-2">
                      {cs.summary}
                    </p>
                  )}
                  <div className="mt-auto font-mono-brand text-[10px] tracking-[0.08em] uppercase text-paper/60">
                    READ →
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
