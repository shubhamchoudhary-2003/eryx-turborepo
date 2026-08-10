import { SectionHeading } from './shared';

export function ServicesGridBlock(props: any) {
  const { eyebrowNum = '01', eyebrowLabel = 'Services', heading, intro, services } = props;
  return (
    <section className="section-y">
      <div className="shell">
        <SectionHeading
          num={eyebrowNum}
          label={eyebrowLabel}
          heading={heading}
          intro={intro}
          action={{ href: '/services', label: 'View all' }}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {(services || []).map((s: any, i: number) => (
            <a
              key={s._id}
              href={`/services#${s.slug}`}
              className="group rule-interactive p-6 min-h-[190px] flex flex-col no-underline text-ink"
            >
              <div className="t-meta">MOD_{String(i + 1).padStart(2, '0')}</div>
              <div className="mt-auto">
                <div className="font-hand text-[30px] leading-[1.1] font-bold">{s.title}</div>
                {s.description && (
                  <p className="t-small mt-2.5 line-clamp-2 text-muted">{s.description}</p>
                )}
              </div>
              <div className="mt-4 font-mono-brand text-[15px] text-muted group-hover:text-accent group-hover:translate-x-1 transition-all">
                →
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
