import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { PricingTableBlock } from '@/components/blocks/PricingTable';
import { WFLines } from '@/components/Wireframe';
import { sanityFetch } from '@/sanity/client';
import { pricingPlansQuery } from '@/sanity/queries';
import { JsonLd, buildMetadata, webPageGraph } from '@/sanity/seo';

export const revalidate = 60;
export const metadata = buildMetadata({
  title: 'Pricing',
  description: 'Three ways to work with us — a focused sprint, a full build, or an embedded senior team.',
  path: '/pricing',
});

export default async function PricingPage() {
  const plans = await sanityFetch<any[]>({ query: pricingPlansQuery });
  return (
    <>
      <Nav active="pricing" />
      <JsonLd
        data={webPageGraph({
          type: 'WebPage',
          title: 'Pricing',
          description: metadata.description ?? undefined,
          path: '/pricing',
          crumbs: [
            { name: 'Home', path: '/' },
            { name: 'Pricing', path: '/pricing' },
          ],
        })}
      />
      <main>
        <header className="pt-12 pb-10 text-center">
          <div className="shell">
            <div className="t-eyebrow">[ PRICING ]</div>
            <h1 className="t-h1 m-0 mt-3 mx-auto max-w-[18ch]">
              Three ways to work with us.
            </h1>
            <div className="max-w-[500px] mx-auto mt-5">
              <WFLines count={2} />
            </div>
          </div>
        </header>

        <PricingTableBlock eyebrowNum="06" eyebrowLabel="Pricing" plans={plans} />
      </main>
      <Footer />
    </>
  );
}
