import { SectionHeading } from './shared';

const STEP_COLORS = ['bg-red', 'bg-green', 'bg-blue', 'bg-ink'];

export function ProcessStepsBlock(props: any) {
  const { eyebrowNum = '03', eyebrowLabel = 'Process', heading = 'How we ship', steps } = props;
  const items =
    steps && steps.length
      ? steps
      : [
          { number: '01', title: 'Discover', description: '1 week — scope, audit, plan' },
          { number: '02', title: 'Design', description: '2 wk — wireframes → hi-fi' },
          { number: '03', title: 'Build', description: '4–8 wk — sprints, weekly demos' },
          { number: '04', title: 'Ship + iterate', description: 'ongoing — measure, improve' },
        ];
  return (
    <section className="section-y">
      <div className="shell">
        <SectionHeading num={eyebrowNum} label={eyebrowLabel} heading={heading} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {items.map((s: any, i: number) => (
            <div key={s._key || i} className="rule-interactive p-6 min-h-[190px] flex flex-col">
              <div className="t-meta">{s.number || String(i + 1).padStart(2, '0')}</div>
              <div className="font-hand text-[26px] leading-[1.12] font-bold mt-3">{s.title}</div>
              <p className="t-small text-muted mt-2.5">{s.description}</p>
              <div className={`mt-auto pt-6 h-[5px] ${STEP_COLORS[i % STEP_COLORS.length]}`} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
