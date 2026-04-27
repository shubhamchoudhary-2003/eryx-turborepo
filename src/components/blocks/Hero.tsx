export function HeroBlock(props: any) {
  const { eyebrow, tagBefore, tagAfter, eyebrowTags, title, titleEm, subtitle, cta, meta } = props;

  const chips: string[] = Array.isArray(eyebrowTags) && eyebrowTags.length
    ? eyebrowTags.map((t: any) => (typeof t === 'string' ? t : t.label)).filter(Boolean)
    : [tagBefore, tagAfter].filter(Boolean);

  return (
    <section className="relative pt-16 pb-16 overflow-hidden">
      <div className="shell grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-12 items-start">
        <div className="relative z-10">
          {chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-8 font-mono-brand text-[10.5px] tracking-[0.08em] text-muted">
              {chips.map((c, i) => (
                <span key={i} className="flex items-center gap-2">
                  <span>[ {c.toUpperCase()} ]</span>
                  {i < chips.length - 1 && <span aria-hidden>•</span>}
                </span>
              ))}
            </div>
          )}
          {eyebrow && !chips.length && <div className="text-mono-eyebrow mb-4">{eyebrow}</div>}
          <h1
            className="font-hand m-0 text-[clamp(48px,8.4vw,120px)] leading-[1.05] tracking-[-0.005em] max-w-[14ch]"
            style={{ fontWeight: 700 }}
          >
            {title}
            {titleEm && <> {titleEm}</>}
          </h1>
          {subtitle && (
            <p className="max-w-2xl mt-7 text-[16px] leading-[1.55] text-muted">{subtitle}</p>
          )}
          {cta && (cta.primaryLabel || cta.secondaryLabel) && (
            <div className="flex gap-3 mt-9 flex-wrap">
              {cta.primaryLabel && (
                <a
                  href={cta.primaryHref || '#'}
                  className="bg-ink text-paper px-6 py-4 no-underline font-mono-brand text-[11px] uppercase tracking-[0.08em] hover:bg-accent transition-colors inline-flex items-center gap-2"
                  style={{ border: '1.5px dashed #1A1A1A', borderRadius: 3 }}
                >
                  {cta.primaryLabel} <span>→</span>
                </a>
              )}
              {cta.secondaryLabel && (
                <a
                  href={cta.secondaryHref || '#'}
                  className="text-ink px-6 py-4 no-underline font-mono-brand text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper transition-colors"
                  style={{ border: '1.5px dashed #1A1A1A', borderRadius: 3 }}
                >
                  {cta.secondaryLabel}
                </a>
              )}
            </div>
          )}
          {meta && meta.length > 0 && (
            <div className="flex gap-12 mt-16 flex-wrap">
              {meta.map((m: any, i: number) => (
                <div key={i}>
                  <div className="text-mono-eyebrow mb-1.5">{m.label}</div>
                  <div className="font-hand text-3xl">{m.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RGB grid motif */}
        <div className="hidden lg:grid grid-cols-2 grid-rows-3 gap-2 w-[260px] h-[260px] mt-4 self-start" aria-hidden>
          <div />
          <div className="bg-r rounded-[2px]" />
          <div className="bg-g rounded-[2px]" />
          <div />
          <div />
          <div className="bg-b rounded-[2px]" />
        </div>
      </div>
    </section>
  );
}
