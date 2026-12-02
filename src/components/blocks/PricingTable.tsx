import { Badge, ButtonLink } from '../ui';
import { SectionHeading } from './shared';

export function PricingTableBlock(props: any) {
  const { eyebrowNum = '06', eyebrowLabel = 'Pricing', heading, intro, plans = [] } = props;
  return (
    <section className="section-y rule-b">
      <div className="shell">
        <SectionHeading num={eyebrowNum} label={eyebrowLabel} heading={heading} intro={intro} />

        <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3">
          {plans.map((p: any, i: number) => {
            const featured = Boolean(p.featured);
            return (
              <li
                key={p._id || i}
                className={`flex flex-col p-6 sm:p-8 ${
                  featured
                    ? 'bg-ink text-on-ink'
                    : 'border border-line bg-card transition-colors hover:border-ink'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`t-meta ${featured ? 'text-on-ink-dim' : ''}`}>
                    Tier {String(i + 1).padStart(2, '0')}
                  </span>
                  {featured && <Badge tone="red">Most popular</Badge>}
                </div>

                <h3 className="t-h3 m-0 mt-6">{p.title}</h3>
                <p className="m-0 mt-3 font-display text-[clamp(32px,3.2vw,44px)] font-bold leading-none tracking-[-0.03em]">
                  {p.price}
                </p>
                {(p.subtitle || p.priceNote) && (
                  <p className={`m-0 mt-3 text-[15px] ${featured ? 'text-on-ink-soft' : 'text-muted'}`}>
                    {p.subtitle || p.priceNote}
                  </p>
                )}

                <ul
                  className={`m-0 mt-8 flex list-none flex-col gap-3 border-t p-0 pt-6 ${
                    featured ? 'border-line-on-ink' : 'border-line'
                  }`}
                >
                  {(p.features || []).map((f: any, j: number) => (
                    <li
                      key={f._key || j}
                      className={`flex gap-3 text-[15px] leading-[1.5] ${
                        featured ? 'text-on-ink-soft' : 'text-ink-soft'
                      }`}
                    >
                      <span aria-hidden className="mt-[7px] h-2 w-2 shrink-0 bg-accent" />
                      {f.label}
                    </li>
                  ))}
                </ul>

                {p.cta?.label && (
                  <div className="mt-auto pt-8">
                    <ButtonLink
                      href={p.cta.href || '/contact'}
                      variant={featured ? 'on-ink' : 'secondary'}
                      arrow
                      className="w-full"
                    >
                      {p.cta.label}
                    </ButtonLink>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
