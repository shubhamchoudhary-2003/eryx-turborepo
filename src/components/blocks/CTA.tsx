export function CTABlock(props: any) {
  const { title, titleEm, subtitle, primaryLabel, primaryHref, secondaryLabel, secondaryHref } = props;
  return (
    <section
      className="py-24 text-center"
      style={{ borderTop: '1.5px dashed #6B6558' }}
    >
      <div className="shell">
        <h2
          className="font-hand text-[clamp(48px,8vw,96px)] leading-[1.05] tracking-[-0.01em] m-0"
          style={{ fontWeight: 700 }}
        >
          {title}
          {titleEm && <> {titleEm}</>}
        </h2>
        {subtitle && (
          <div className="font-mono-brand text-[12px] uppercase tracking-[0.06em] text-muted mt-5 max-w-xl mx-auto">
            ┗ {subtitle}
          </div>
        )}
        <div className="flex gap-3 justify-center mt-9 flex-wrap">
          {primaryLabel && (
            <a
              href={primaryHref || '#'}
              className="bg-ink text-paper px-6 py-4 no-underline font-mono-brand text-[11px] uppercase tracking-[0.08em] hover:bg-accent transition-colors inline-flex items-center gap-2"
              style={{ border: '1.5px dashed #1A1A1A', borderRadius: 3 }}
            >
              {primaryLabel} <span>→</span>
            </a>
          )}
          {secondaryLabel && (
            <a
              href={secondaryHref || '#'}
              className="px-6 py-4 no-underline text-ink font-mono-brand text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper transition-colors"
              style={{ border: '1.5px dashed #1A1A1A', borderRadius: 3 }}
            >
              {secondaryLabel}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
