export function HeroBlock(props: any) {
  const { eyebrow, eyebrowTags, title, titleEm, subtitle, cta, meta } = props;

  const chips: string[] = Array.isArray(eyebrowTags)
    ? eyebrowTags.map((t: any) => (typeof t === 'string' ? t : t?.label)).filter(Boolean)
    : [];

  return (
    <section className="relative pt-14 pb-20 overflow-hidden">
      <div className="shell grid grid-cols-1 lg:grid-cols-[1fr_200px] gap-12 items-start">
        <div className="relative z-10">
          {chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 mb-9 t-meta">
              {chips.map((c, i) => (
                <span key={i} className="flex items-center gap-2">
                  <span>{c.toUpperCase()}</span>
                  {i < chips.length - 1 && (
                    <span aria-hidden className="text-accent">
                      •
                    </span>
                  )}
                </span>
              ))}
            </div>
          )}
          {eyebrow && !chips.length && <div className="t-eyebrow mb-5">{eyebrow}</div>}

          <h1 className="t-display m-0 max-w-[15ch]">
            {title}
            {titleEm && (
              <>
                {' '}
                <span className="text-accent">{titleEm}</span>
              </>
            )}
          </h1>

          {subtitle && <p className="t-lead max-w-[54ch] mt-8">{subtitle}</p>}

          {cta && (cta.primaryLabel || cta.secondaryLabel) && (
            <div className="flex gap-3 mt-10 flex-wrap">
              {cta.primaryLabel && (
                <a href={cta.primaryHref || '#'} className="btn btn-primary">
                  {cta.primaryLabel} <span aria-hidden>→</span>
                </a>
              )}
              {cta.secondaryLabel && (
                <a href={cta.secondaryHref || '#'} className="btn btn-secondary">
                  {cta.secondaryLabel}
                </a>
              )}
            </div>
          )}

          {meta && meta.length > 0 && (
            <div className="flex gap-x-14 gap-y-8 mt-16 flex-wrap">
              {meta.map((m: any, i: number) => (
                <div key={i}>
                  <div className="t-meta mb-2">{m.label}</div>
                  <div className="font-hand text-[30px] leading-none font-bold">{m.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RGB grid motif */}
        <div className="hidden lg:grid grid-cols-2 gap-2 w-[200px] mt-4 self-start" aria-hidden>
          <div className="aspect-square" />
          <div className="aspect-square bg-red" />
          <div className="aspect-square bg-green" />
          <div className="aspect-square" />
          <div className="aspect-square" />
          <div className="aspect-square bg-blue" />
        </div>
      </div>
    </section>
  );
}
