export function CTABlock(props: any) {
  const { title, titleEm, subtitle, primaryLabel, primaryHref, secondaryLabel, secondaryHref } =
    props;
  return (
    <section className="section-y text-center rule-t">
      <div className="shell">
        <h2 className="t-display m-0 mx-auto max-w-[16ch]">
          {title}
          {titleEm && (
            <>
              {' '}
              <span className="text-accent">{titleEm}</span>
            </>
          )}
        </h2>
        {subtitle && (
          <div className="t-eyebrow mt-6 max-w-xl mx-auto normal-case tracking-[0.06em]">
            ┗ {subtitle}
          </div>
        )}
        <div className="flex gap-3 justify-center mt-10 flex-wrap">
          {primaryLabel && (
            <a href={primaryHref || '#'} className="btn btn-primary">
              {primaryLabel} <span aria-hidden>→</span>
            </a>
          )}
          {secondaryLabel && (
            <a href={secondaryHref || '#'} className="btn btn-secondary">
              {secondaryLabel}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
