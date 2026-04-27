import { getPayload } from 'payload';
import config from '@payload-config';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WorkIndex } from '@/components/WorkIndex';
import { WFNote } from '@/components/Wireframe';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Work' };

export default async function WorkIndexPage() {
  const payload = await getPayload({ config });
  const r = await payload.find({ collection: 'caseStudies', limit: 50, sort: '-year' });
  const items = r.docs as any[];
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
