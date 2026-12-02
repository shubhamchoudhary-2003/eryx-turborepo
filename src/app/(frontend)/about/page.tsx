import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WFImage, WFLines } from '@/components/Wireframe';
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
  const team = await sanityFetch<any[]>({ query: teamMembersQuery });

  const stats: { v: string; l: string }[] = [
    { v: '80+', l: 'shipped projects' },
    { v: String(team.length), l: 'team members' },
    { v: '5 yrs', l: 'since 2021' },
    { v: '24h', l: 'avg reply time' },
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
        {/* HEADER — eyebrow + plain handwritten headline + WFLines (no sticky note, no italic, no underline) */}
        <header className="pt-12 pb-10">
          <div className="shell">
            <div className="t-eyebrow">[ ABOUT ]</div>
            <h1 className="t-h1 m-0 mt-3 max-w-[18ch]">
              Engineers and designers who actually finish things.
            </h1>
            <div className="max-w-[600px] mt-5">
              <WFLines count={3} />
            </div>
          </div>
        </header>

        {/* STATS — top hairline, 4-col, handwritten numbers */}
        <section >
          <div className="shell py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, i) => (
              <div key={i}>
                <div
                  className="font-hand leading-none"
                  style={{ fontSize: 'clamp(36px, 4vw, 44px)', fontWeight: 700 }}
                >
                  {s.v}
                </div>
                <div className="font-mono-brand text-[11px] tracking-[0.04em] text-muted mt-3">
                  {s.l}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* TEAM — left-aligned eyebrow, 4-col grid, WFImage portraits */}
        <section className="pt-8 pb-14">
          <div className="shell">
            <div className="t-eyebrow mb-4">
              [ TEAM / {team.length} ]
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {team.map((m: any) => (
                <div key={m._id}>
                  <WFImage height={180} caption="[ portrait ]" image={m.avatar} />
                  <div
                    className="font-hand mt-2 leading-tight"
                    style={{ fontSize: 16, fontWeight: 700 }}
                  >
                    {m.name}
                  </div>
                  <div className="font-mono-brand text-[10.5px] tracking-[0.04em] text-muted mt-0.5">
                    {m.role}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
