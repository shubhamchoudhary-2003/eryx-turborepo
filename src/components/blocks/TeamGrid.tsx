import { Avatar } from '../ui';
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
      <TeamList members={members} onInk={onInk} />
    </div>
  );
}

export type TeamMember = {
  _id: string;
  name: string;
  role?: string;
  bio?: string;
  avatar?: { asset?: unknown; alt?: string } | null;
};

export function TeamList({ members, onInk }: { members: TeamMember[]; onInk?: boolean }) {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-10 p-0 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {members.map((m, i) => (
        <li key={m._id}>
          <Avatar name={m.name} image={m.avatar} index={i} />
          <h3 className="t-h3 m-0 mt-4">{m.name}</h3>
          {m.role && (
            <p className={`t-meta m-0 mt-2 ${onInk ? 'text-on-ink-dim' : ''}`}>{m.role}</p>
          )}
          {m.bio && (
            <p className={`t-small m-0 mt-3 ${onInk ? 'text-on-ink-soft' : 'text-muted'}`}>{m.bio}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
