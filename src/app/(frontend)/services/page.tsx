import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WFImage, WFLines, WFNote } from '@/components/Wireframe';
import { sanityFetch } from '@/sanity/client';
import { servicesQuery } from '@/sanity/queries';
import { JsonLd, buildMetadata, serviceCatalogJsonLd, webPageGraph } from '@/sanity/seo';

export const revalidate = 60;
export const metadata = buildMetadata({
  title: 'Medusa Development & Headless Commerce Services',
  description:
    'Medusa (MedusaJS) development, Shopify-to-Medusa migrations, headless commerce, web applications, AI systems, admin & CMS, plugins and design systems.',
  path: '/services',
});

export default async function ServicesPage() {
  const services = await sanityFetch<any[]>({ query: servicesQuery });
  return (
    <>
      <Nav active="services" />
      <JsonLd
        data={webPageGraph({
          title: 'Medusa Development & Headless Commerce Services',
          path: '/services',
          crumbs: [
            { name: 'Home', path: '/' },
            { name: 'Services', path: '/services' },
          ],
          extra: [serviceCatalogJsonLd(services)],
        })}
      />
      <main className="relative">
        <header className="pt-12 pb-10" >
          <div className="shell relative">
            <div className="t-eyebrow">
              [ SERVICES ]
            </div>
            <h1 className="t-h1 m-0 mt-3 max-w-[18ch]">
              Six things we do exceptionally well.
            </h1>
            <div className="max-w-[600px] mt-5">
              <WFLines count={2} />
            </div>
            <div className="hidden lg:block absolute top-2 right-4 z-10 pointer-events-none">
              <WFNote rot={3}>
                each service = sticky row
                <br />
                w/ deliverables list +<br />
                sample work thumbnail
              </WFNote>
            </div>
          </div>
        </header>

        <div className="shell py-2">
          {services.map((s, i) => {
            const deliverables = (s.deliverables?.length ? s.deliverables : s.capabilities) || [];
            return (
              <article
                id={s.slug}
                key={s._id}
                className={`grid grid-cols-1 md:grid-cols-[120px_1fr_240px_220px] gap-8 py-10 items-start ${
                  i === 0 ? '' : 'border-t border-[var(--color-rule)]/60'
                }`}
              >
                <div className="t-meta">
                  SERVICE_{s.number}
                </div>

                <div>
                  <h2 className="font-display text-[clamp(28px,3.5vw,48px)] leading-[1.05] tracking-[-0.015em] m-0">
                    {s.title}
                  </h2>
                  {s.description ? (
                    <p className="mt-3 text-[14px] leading-[1.55] text-ink/80 max-w-[44ch]">
                      {s.description}
                    </p>
                  ) : (
                    <div className="mt-3 max-w-[420px]">
                      <WFLines count={3} />
                    </div>
                  )}
                </div>

                <div>
                  <div className="font-mono-brand text-[10px] tracking-[0.08em] text-muted uppercase mb-2.5">
                    Deliverables
                  </div>
                  <ul className="list-none p-0 m-0 flex flex-col gap-1">
                    {deliverables.map((d: any, j: number) => (
                      <li key={j} className="font-mono-brand text-[12px]">
                        <span className="text-accent mr-2">+</span>
                        {d.label}
                      </li>
                    ))}
                  </ul>
                </div>

                <WFImage height={140} caption="[ work shot ]" />
              </article>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}
