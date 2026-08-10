import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WorkIndex } from '@/components/WorkIndex';
import { WFNote } from '@/components/Wireframe';
import { sanityFetch } from '@/sanity/client';
import { caseStudiesQuery } from '@/sanity/queries';
import { buildMetadata } from '@/sanity/seo';

export const revalidate = 60;
export const metadata = buildMetadata({
  title: 'Work',
  description: 'Selected case studies: headless commerce, B2B platforms and product work we have shipped.',
  path: '/work',
});

export default async function WorkIndexPage() {
  const items = await sanityFetch<any[]>({ query: caseStudiesQuery });
  return (
    <>
      <Nav active="work" />
      <main className="relative">
        <header className="pt-12 pb-6">
          <div className="shell relative">
            <div className="font-mono-brand text-[11px] tracking-[0.06em] text-muted">
              [ WORK / {items.length} PROJECTS ]
            </div>
            <h1
              className="font-hand m-0 mt-3 text-[clamp(48px,7vw,88px)] leading-[1.05] tracking-[-0.01em]"
              style={{ fontWeight: 700 }}
            >
              Selected work.
            </h1>
            <div className="hidden lg:block absolute top-2 right-4 z-10 pointer-events-none">
              <WFNote rot={-3}>
                Filterable grid.
                <br />
                Each card → case study
                <br />
                w/ metrics + outcome
              </WFNote>
            </div>
          </div>
        </header>

        <WorkIndex items={items} />
      </main>
      <Footer />
    </>
  );
}
