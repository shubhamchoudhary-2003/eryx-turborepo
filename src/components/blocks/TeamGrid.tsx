import { WFImage } from '../Wireframe';
import { SectionHeading } from './shared';

export function TeamGridBlock(props: any) {
  const { eyebrowNum, eyebrowLabel = 'Team', heading, members = [], onInk } = props;
  if (!members.length) return null;

  return (
    <div className="shell">
      <SectionHeading
        num={eyebrowNum}
        label={`${eyebrowLabel} / ${members.length}`}
        heading={heading}
        onInk={onInk}
      />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-9">
        {members.map((m: any) => (
          <div key={m._id}>
            <WFImage height={180} caption="[ portrait ]" image={m.avatar} onInk={onInk} />
            <div className="font-hand text-[18px] leading-tight font-bold mt-3">{m.name}</div>
            <div className={`t-meta mt-1.5 ${onInk ? 'text-on-ink-dim' : ''}`}>{m.role}</div>
            {m.bio && (
              <p className={`t-small mt-2 ${onInk ? 'text-on-ink-soft' : 'text-muted'}`}>{m.bio}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
