import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WFLines } from '@/components/Wireframe';
import { JsonLd, buildMetadata, webPageGraph } from '@/sanity/seo';

export const metadata = buildMetadata({
  title: 'Careers',
  description: 'Build with us. Open roles at Eryx Innovations Lab.',
  path: '/careers',
});

const ROLES: { number: string; title: string; type: string; location: string; summary: string }[] = [
  // No open roles right now — show empty state.
];

export default function CareersPage() {
  return (
    <>
      <Nav active="careers" />
      <JsonLd
        data={webPageGraph({
          type: 'WebPage',
          title: 'Careers',
          description: metadata.description ?? undefined,
          path: '/careers',
          crumbs: [
            { name: 'Home', path: '/' },
            { name: 'Careers', path: '/careers' },
          ],
        })}
      />
      <main>
        <header className="pt-12 pb-10">
          <div className="shell">
            <div className="t-eyebrow">[ CAREERS ]</div>
            <h1 className="t-h1 m-0 mt-3 max-w-[18ch]">
              Build with us.
            </h1>
            <div className="max-w-[600px] mt-5">
              <WFLines count={2} />
            </div>
          </div>
        </header>

        <section >
          <div className="shell py-10">
            <div className="t-eyebrow mb-6">
              [ OPEN ROLES / {ROLES.length} ]
            </div>
            {ROLES.length === 0 ? (
              <div className="font-mono-brand text-[12px] text-muted py-12 text-center">
                ↳ No open roles right now. Drop us a line at{' '}
                <a
                  href="mailto:hello@eryxinnovationslab.com"
                  className="text-ink no-underline hover:text-accent"
                >
                  hello@eryxinnovationslab.com
                </a>{' '}
                if you think you'd be a fit.
              </div>
            ) : (
              ROLES.map((r, i) => (
                <article
                  key={r.number}
                  className="grid grid-cols-1 md:grid-cols-[120px_1fr_1fr_120px] gap-8 py-8 items-start"
                  style={i === 0 ? undefined : { borderTop: '1px solid var(--color-line)' }}
                >
                  <div className="t-eyebrow">
                    ROLE_{r.number}
                  </div>
                  <h2
                    className="font-hand m-0 leading-[1.1]"
                    style={{ fontSize: 'clamp(22px,2.4vw,32px)', fontWeight: 700 }}
                  >
                    {r.title}
                  </h2>
                  <p className="text-[14px] leading-[1.55] text-ink/80">{r.summary}</p>
                  <div className="font-mono-brand text-[10.5px] tracking-[0.06em] text-muted uppercase">
                    {r.type}
                    <br />
                    {r.location}
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
