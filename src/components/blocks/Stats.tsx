import { SectionHeading } from './shared';

export function StatsBlock(props: any) {
  const { eyebrowNum, eyebrowLabel, heading, items = [], onInk } = props;
  if (!items.length) return null;

  return (
    <div className="shell">
      <SectionHeading num={eyebrowNum} label={eyebrowLabel} heading={heading} onInk={onInk} />
      <div
        className="grid gap-x-10 gap-y-12 grid-cols-2"
        style={{ gridTemplateColumns: `repeat(auto-fit, minmax(180px, 1fr))` }}
      >
        {items.map((s: any, i: number) => (
          <div key={s._key || i}>
            <div className="font-hand text-[clamp(44px,6vw,76px)] leading-none font-bold">
              {s.value}
            </div>
            <div className={`t-meta mt-4 ${onInk ? 'text-on-ink-dim' : ''}`}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
