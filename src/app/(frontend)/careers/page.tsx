import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WFLines } from '@/components/Wireframe';
import { buildMetadata } from '@/sanity/seo';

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
      <main>
        <header className="pt-12 pb-10">
          <div className="shell">
            <div className="font-mono-brand text-[11px] tracking-[0.06em] text-muted">[ CAREERS ]</div>
            <h1
              className="font-hand m-0 mt-3 text-[clamp(48px,7vw,88px)] leading-[1.05] tracking-[-0.01em] max-w-[18ch]"
              style={{ fontWeight: 700 }}
            >
              Build with us.
            </h1>
            <div className="max-w-[600px] mt-5">
              <WFLines count={2} />
            </div>
          </div>
        </header>

        <section style={{ borderTop: '1.5px dashed #6B6558' }}>
          <div className="shell py-10">
            <div className="font-mono-brand text-[11px] tracking-[0.06em] text-muted mb-6">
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
                  style={i === 0 ? undefined : { borderTop: '1.5px dashed #6B6558' }}
                >
                  <div className="font-mono-brand text-[11px] tracking-[0.06em] text-muted">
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
