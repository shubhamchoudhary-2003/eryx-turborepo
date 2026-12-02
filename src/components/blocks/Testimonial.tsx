import { SectionHeading } from './shared';

export function TestimonialBlock(props: any) {
  const { eyebrowNum = '05', eyebrowLabel = 'Testimonial', testimonial } = props;
  if (!testimonial?.quote) return null;

  const role = [testimonial.authorRole, testimonial.company].filter(Boolean).join(', ');

  return (
    <section className="section-y rule-t">
      <div className="shell">
        <SectionHeading num={eyebrowNum} label={eyebrowLabel} />
        <figure className="m-0 grid gap-8 md:grid-cols-[96px_1fr] md:gap-12">
          <span aria-hidden className="font-display text-[96px] leading-[0.7] text-accent md:text-[140px]">
            “
          </span>
          <div>
            <blockquote className="m-0">
              <p className="m-0 max-w-[32ch] font-display text-[clamp(26px,3.4vw,48px)] font-semibold leading-[1.15] tracking-[-0.025em] text-balance">
                {testimonial.quote}
              </p>
            </blockquote>
            <figcaption className="mt-10 flex items-center gap-4 border-t border-line pt-6">
              <span aria-hidden className="grid grid-cols-2 gap-[3px]">
                <span className="h-2 w-2" />
                <span className="h-2 w-2 bg-red" />
                <span className="h-2 w-2 bg-green" />
                <span className="h-2 w-2" />
                <span className="h-2 w-2" />
                <span className="h-2 w-2 bg-blue" />
              </span>
              <span>
                {testimonial.authorName && (
                  <span className="block font-semibold text-body">{testimonial.authorName}</span>
                )}
                {role && <span className="t-meta block mt-1">{role}</span>}
              </span>
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}
