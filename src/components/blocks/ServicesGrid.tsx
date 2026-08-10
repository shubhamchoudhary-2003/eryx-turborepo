export function ServicesGridBlock(props: any) {
  const { eyebrowNum = '01', eyebrowLabel = 'Services', heading, intro, services } = props;
  return (
    <section className="py-20">
      <div className="shell">
        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
          <div>
            <div className="font-mono-brand text-[10.5px] tracking-[0.08em] text-muted mb-2 uppercase">
              [ {eyebrowNum} / {eyebrowLabel} ]
            </div>
            {heading && (
              <h2 className="font-hand text-[clamp(36px,5vw,64px)] leading-[1.05] m-0">
                {heading}
              </h2>
            )}
            {intro && <p className="max-w-xl mt-5 text-muted text-[15px]">{intro}</p>}
          </div>
          <a
            href="/services"
            className="font-mono-brand text-[11px] tracking-[0.08em] uppercase text-muted hover:text-ink no-underline"
          >
            VIEW ALL →
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {(services || []).map((s: any, i: number) => (
            <a
              key={s._id}
              href={`/services#${s.slug}`}
              className="group p-5 min-h-[170px] flex flex-col no-underline text-ink transition-colors"
              style={{ border: '1.5px dashed #6B6558', borderRadius: 3 }}
            >
              <div className="font-mono-brand text-[10px] tracking-[0.08em] text-muted uppercase">
                MOD_{String(i + 1).padStart(2, '0')}
              </div>
              <div className="mt-auto">
                <div className="font-hand text-[28px] leading-[1.15]">{s.title}</div>
                {s.description && (
                  <div className="font-mono-brand text-[10.5px] text-muted mt-2 leading-[1.5] line-clamp-2">
                    {s.description}
                  </div>
                )}
              </div>
              <div className="mt-3 font-mono-brand text-[14px] text-ink group-hover:text-accent transition-colors">
                →
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
