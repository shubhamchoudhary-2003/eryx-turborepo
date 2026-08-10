export function TestimonialBlock(props: any) {
  const { eyebrowNum = '05', eyebrowLabel = 'Testimonial', testimonial } = props;
  if (!testimonial?.quote) return null;

  const attribution = [testimonial.authorName, testimonial.authorRole, testimonial.company]
    .filter(Boolean)
    .join(', ');

  return (
    <section className="section-y rule-t">
      <div className="shell">
        <div className="t-eyebrow mb-9">
          [ {eyebrowNum} / {eyebrowLabel} ]
        </div>
        <blockquote className="m-0 max-w-[22ch] md:max-w-[26ch]">
          <p className="font-display text-[clamp(30px,4.2vw,58px)] leading-[1.18] tracking-[-0.015em] m-0">
            <span className="text-accent" aria-hidden>
              “
            </span>
            {testimonial.quote}
            <span className="text-accent" aria-hidden>
              ”
            </span>
          </p>
          <footer className="t-meta mt-8">↳ {attribution}</footer>
        </blockquote>
      </div>
    </section>
  );
}
