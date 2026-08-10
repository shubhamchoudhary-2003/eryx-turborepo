export function PricingTableBlock(props: any) {
  const { eyebrowNum = '06', eyebrowLabel = 'Pricing', heading, intro, plans = [] } = props;
  return (
    <section className="py-24 border-b border-line">
      <div className="shell">
        <div className="mb-10">
          <div className="font-mono-brand text-[10.5px] tracking-[0.08em] text-muted mb-2 uppercase">
            [ {eyebrowNum} / {eyebrowLabel} ]
          </div>
          {heading && (
            <h2 className="font-display text-[clamp(36px,5vw,64px)] leading-[1.02] tracking-[-0.015em] m-0">
              {heading}
            </h2>
          )}
          {intro && <p className="max-w-xl mt-5 text-muted text-[15px]">{intro}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {plans.map((p: any, i: number) => (
            <div
              key={p._id || i}
              className={`p-6 flex flex-col min-h-[300px] border ${
                p.featured ? 'bg-ink text-paper border-ink' : 'border-ink/25 text-ink'
              }`}
            >
              <div
                className={`font-mono-brand text-[10px] tracking-[0.08em] uppercase ${
                  p.featured ? 'text-paper/60' : 'text-muted'
                }`}
              >
                TIER_{String(i + 1).padStart(2, '0')}
              </div>
              <div className="font-display text-[28px] leading-[1.1] mt-3">{p.title}</div>
              <div className="font-display text-[22px] leading-none mt-2">{p.price}</div>
              {(p.subtitle || p.priceNote) && (
                <div
                  className={`font-mono-brand text-[10.5px] tracking-[0.04em] mt-1.5 ${
                    p.featured ? 'text-paper/65' : 'text-muted'
                  }`}
                >
                  {p.subtitle || p.priceNote}
                </div>
              )}
              <div
                className={`my-4 border-t border-dashed ${
                  p.featured ? 'border-paper/25' : 'border-ink/20'
                }`}
              />
              <ul className="list-none p-0 m-0 flex flex-col gap-1.5">
                {(p.features || []).map((f: any, j: number) => (
                  <li key={j} className="font-mono-brand text-[11px] flex gap-2">
                    <span className={p.featured ? 'text-g' : 'text-accent'}>+</span>
                    {f.label}
                  </li>
                ))}
              </ul>
              {p.cta?.label && (
                <a
                  href={p.cta.href || '/contact'}
                  className={`mt-auto pt-5 font-mono-brand text-[11px] uppercase tracking-[0.08em] no-underline border-t border-dashed ${
                    p.featured
                      ? 'border-paper/25 text-paper'
                      : 'border-ink/20 text-ink'
                  }`}
                >
                  <span className="inline-block pt-3">BOOK CALL →</span>
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
