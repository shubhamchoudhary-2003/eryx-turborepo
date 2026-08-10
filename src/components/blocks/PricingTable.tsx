import { SectionHeading } from './shared';

export function PricingTableBlock(props: any) {
  const { eyebrowNum = '06', eyebrowLabel = 'Pricing', heading, intro, plans = [] } = props;
  return (
    <section className="section-y rule-b">
      <div className="shell">
        <SectionHeading num={eyebrowNum} label={eyebrowLabel} heading={heading} intro={intro} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {plans.map((p: any, i: number) => {
            const featured = Boolean(p.featured);
            return (
              <div
                key={p._id || i}
                className={`p-7 flex flex-col min-h-[340px] rounded-[3px] transition-shadow ${
                  featured
                    ? 'bg-ink text-on-ink border-[1.5px] border-solid border-ink shadow-[var(--shadow-card-hover)]'
                    : 'border-[1.5px] border-dashed border-rule hover:border-ink hover:bg-card hover:shadow-[var(--shadow-card)]'
                }`}
              >
                <div className={`t-meta ${featured ? 'text-on-ink-dim' : ''}`}>
                  TIER_{String(i + 1).padStart(2, '0')}
                  {featured && <span className="text-accent-light ml-2">★ POPULAR</span>}
                </div>

                <div className="font-hand text-[30px] leading-[1.1] font-bold mt-4">{p.title}</div>
                <div className="font-display text-[26px] leading-none mt-2.5">{p.price}</div>

                {(p.subtitle || p.priceNote) && (
                  <div
                    className={`font-mono-brand text-[11px] tracking-[0.05em] mt-2 ${
                      featured ? 'text-on-ink-dim' : 'text-muted'
                    }`}
                  >
                    {p.subtitle || p.priceNote}
                  </div>
                )}

                <div
                  className={`my-6 border-t border-dashed ${
                    featured ? 'border-[color:var(--color-line-on-ink)]' : 'border-rule'
                  }`}
                />

                <ul className="list-none p-0 m-0 flex flex-col gap-2.5">
                  {(p.features || []).map((f: any, j: number) => (
                    <li
                      key={f._key || j}
                      className={`font-mono-brand text-[11.5px] leading-[1.5] flex gap-2.5 ${
                        featured ? 'text-on-ink-soft' : 'text-ink-soft'
                      }`}
                    >
                      <span className={featured ? 'text-accent-light' : 'text-accent'}>+</span>
                      {f.label}
                    </li>
                  ))}
                </ul>

                {p.cta?.label && (
                  <a
                    href={p.cta.href || '/contact'}
                    className={`mt-auto pt-6 t-meta no-underline inline-flex items-center gap-2 hover:gap-3 transition-all ${
                      featured ? 'text-on-ink hover:text-accent-light' : 'text-ink hover:text-accent'
                    }`}
                  >
                    {p.cta.label.toUpperCase()} <span aria-hidden>→</span>
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
