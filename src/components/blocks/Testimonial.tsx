export function TestimonialBlock(props: any) {
  const { eyebrowNum, eyebrowLabel, testimonial } = props;
  if (!testimonial) return null;
  return (
    <section className="py-30 border-t border-line">
      <div className="shell grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-20 items-start">
        <div>
          <div className="text-mono-eyebrow mb-8">
            <span className="text-accent">{eyebrowNum}</span>{eyebrowLabel}
          </div>
          <blockquote className="font-display text-[clamp(32px,3.6vw,56px)] leading-[1.2] tracking-[-0.015em] m-0">
            <span className="text-accent">“</span>{testimonial.quote}<span className="text-accent">”</span>
          </blockquote>
          <div className="text-mono-eyebrow mt-7">
            ↳ {testimonial.authorName}{testimonial.authorRole && `, ${testimonial.authorRole}`}{testimonial.company && `, ${testimonial.company}`}
          </div>
        </div>
      </div>
    </section>
  );
}
