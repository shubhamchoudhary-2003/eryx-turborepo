import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WFLines } from '@/components/Wireframe';
import { buildMetadata } from '@/sanity/seo';

export const metadata = buildMetadata({
  title: 'Process',
  description: 'From kickoff to live: discovery, shaping, build, then ship and iterate.',
  path: '/process',
});

const STEPS = [
  { n: '01', t: 'Discovery', d: '1 week. Audit, scope workshop, technical spec, fixed estimate.' },
  { n: '02', t: 'Shaping', d: '2 weeks. Wireframes → hi-fi in your brand. Async-first reviews.' },
  { n: '03', t: 'Build', d: '4–10 weeks. 1-week sprints, weekly demos, all code in your repo from day 1.' },
  { n: '04', t: 'Ship & iterate', d: 'Launch + 30 days bundled. Then: retainer or handoff. Your choice.' },
];

export default function ProcessPage() {
  return (
    <>
      <Nav active="process" />
      <main>
        <header className="pt-12 pb-10">
          <div className="shell">
            <div className="font-mono-brand text-[11px] tracking-[0.06em] text-muted">[ PROCESS ]</div>
            <h1
              className="font-hand m-0 mt-3 text-[clamp(48px,7vw,88px)] leading-[1.05] tracking-[-0.01em] max-w-[14ch]"
              style={{ fontWeight: 700 }}
            >
              From kickoff to live.
            </h1>
            <div className="max-w-[600px] mt-5">
              <WFLines count={2} />
            </div>
          </div>
        </header>

        <div style={{ borderTop: '1.5px dashed #6B6558' }}>
          <div className="shell py-2">
            {STEPS.map((s, i) => (
              <article
                key={s.n}
                className={`grid grid-cols-1 md:grid-cols-[120px_1fr_1.4fr] gap-10 py-10 items-start`}
                style={i === 0 ? undefined : { borderTop: '1.5px dashed #6B6558' }}
              >
                <div className="font-mono-brand text-[11px] tracking-[0.06em] text-muted">
                  PHASE_{s.n}
                </div>
                <h2
                  className="font-hand m-0 leading-[1.1]"
                  style={{ fontSize: 'clamp(28px,3.5vw,44px)', fontWeight: 700 }}
                >
                  {s.t}
                </h2>
                <p className="text-[15px] leading-[1.65] max-w-[60ch]">{s.d}</p>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
