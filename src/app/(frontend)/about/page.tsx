import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { TeamList, type TeamMember } from '@/components/blocks/TeamGrid';
import { sanityFetch } from '@/sanity/client';
import { teamMembersQuery } from '@/sanity/queries';
import { JsonLd, buildMetadata, webPageGraph } from '@/sanity/seo';

export const revalidate = 60;
export const metadata = buildMetadata({
  title: 'About',
  description:
    'A Faridabad studio of engineers and designers specialising in Medusa and headless commerce — and who actually finish things.',
  path: '/about',
});

export default async function AboutPage() {
  const team = await sanityFetch<TeamMember[]>({ query: teamMembersQuery });

  const stats: { v: string; l: string }[] = [
    { v: '80+', l: 'Shipped projects' },
    { v: String(team.length), l: 'Team members' },
    { v: '5 yrs', l: 'Building since 2021' },
    { v: '24h', l: 'Average reply time' },
  ];

  return (
    <>
      <Nav active="about" />
      <JsonLd
        data={webPageGraph({
          type: 'AboutPage',
          title: 'About',
          description: metadata.description ?? undefined,
          path: '/about',
          crumbs: [
            { name: 'Home', path: '/' },
            { name: 'About', path: '/about' },
          ],
        })}
      />
      <main>
        <header className="section-y-sm">
          <div className="shell">
            <div className="t-eyebrow">
              <span className="text-muted-2">04 / </span>
              <span className="text-ink">About</span>
            </div>
            <h1 className="t-h1 m-0 mt-4 max-w-[18ch]">
              Engineers and designers who actually finish things.
            </h1>
            <p className="t-lead m-0 mt-6 max-w-[56ch]">{metadata.description}</p>
          </div>
        </header>

        <section aria-label="Studio in numbers" className="shell">
          <dl className="m-0 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.l} className="bg-paper p-5 sm:p-8">
                <dt className="t-meta">{s.l}</dt>
                <dd className="m-0 mt-3 font-display text-[clamp(36px,4vw,56px)] font-bold leading-none tracking-[-0.03em]">
                  {s.v}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="section-y">
          <div className="shell">
            <div className="mb-10">
              <div className="t-eyebrow">
                <span className="text-muted-2">Team / </span>
                <span className="text-ink">{team.length} people</span>
              </div>
              <h2 className="t-h2 m-0 mt-4">The people you will work with</h2>
            </div>
            <TeamList members={team} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
