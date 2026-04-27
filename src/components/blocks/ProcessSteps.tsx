const STEP_COLORS = ['bg-r', 'bg-g', 'bg-b', 'bg-ink'];

export function ProcessStepsBlock(props: any) {
  const { eyebrowNum = '03', eyebrowLabel = 'Process', heading = 'How we ship', steps } = props;
  const items = steps && steps.length ? steps : [
    { number: '01', title: 'Discover', description: '1 week — scope, audit, plan' },
    { number: '02', title: 'Design', description: '2 wk — wireframes → hi-fi' },
    { number: '03', title: 'Build', description: '4–8 wk — sprints, weekly demos' },
    { number: '04', title: 'Ship + iterate', description: 'ongoing — measure, improve' },
  ];
  return (
    <section className="py-20">
      <div className="shell">
        <div className="mb-10">
          <div className="font-mono-brand text-[10.5px] tracking-[0.08em] text-muted mb-2 uppercase">
            [ {eyebrowNum} / {eyebrowLabel} ]
          </div>
          {heading && (
            <h2 className="font-hand text-[clamp(36px,5vw,64px)] leading-[1.05] m-0">{heading}</h2>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {items.map((s: any, i: number) => (
            <div
              key={i}
              className="p-5 min-h-[170px] flex flex-col"
              style={{ border: '1.5px dashed #6B6558', borderRadius: 3 }}
            >
              <div className="font-mono-brand text-[10px] tracking-[0.08em] text-muted uppercase">
                {s.number || String(i + 1).padStart(2, '0')}
              </div>
              <div className="font-hand text-[24px] leading-[1.15] mt-2">{s.title}</div>
              <div className="font-mono-brand text-[10.5px] text-muted mt-2 leading-[1.5]">
                {s.description}
              </div>
              <div className={`mt-auto h-[5px] ${STEP_COLORS[i % STEP_COLORS.length]}`} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
