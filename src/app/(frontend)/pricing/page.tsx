import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { PricingTableBlock } from '@/components/blocks/PricingTable';
import { WFLines } from '@/components/Wireframe';
import { sanityFetch } from '@/sanity/client';
import { pricingPlansQuery } from '@/sanity/queries';
import { buildMetadata } from '@/sanity/seo';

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
      <main>
        <header className="pt-12 pb-10 text-center">
          <div className="shell">
            <div className="font-mono-brand text-[11px] tracking-[0.06em] text-muted">[ PRICING ]</div>
            <h1
              className="font-hand m-0 mt-3 mx-auto text-[clamp(48px,7vw,88px)] leading-[1.05] tracking-[-0.01em] max-w-[18ch]"
              style={{ fontWeight: 700 }}
            >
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
