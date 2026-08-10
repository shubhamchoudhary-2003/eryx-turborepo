import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WFImage, WFLines, WFNote } from '@/components/Wireframe';
import { sanityFetch } from '@/sanity/client';
import { caseStudyBySlugQuery } from '@/sanity/queries';
import { buildMetadata } from '@/sanity/seo';

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cs = await sanityFetch<any>({ query: caseStudyBySlugQuery, params: { slug } });
  return buildMetadata({
    title: cs?.title || 'Case study',
    description: cs?.summary,
    seo: cs?.seo,
    path: `/work/${slug}`,
    type: 'article',
  });
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cs = await sanityFetch<any>({ query: caseStudyBySlugQuery, params: { slug } });
  if (!cs) return notFound();

  const stack = (cs.tags || []).map((t: any) => t.label).join(', ');
  const metaCells = [
    { label: 'CLIENT', value: cs.client },
    { label: 'SCOPE', value: cs.scope || cs.tagline },
    { label: 'STACK', value: stack },
    { label: 'TIMELINE', value: cs.timeline || '—' },
    { label: 'YEAR', value: cs.year },
  ].filter((c) => c.value);

  return (
    <>
      <Nav active="work" />
      <main className="relative">
        {/* Top eyebrow strip with back link */}
        <div className="shell pt-8 pb-2 flex justify-between items-center font-mono-brand text-[10.5px] tracking-[0.08em] uppercase text-muted border-b border-dashed border-[#6B6558]/60">
          <span>CASE_01 · {cs.category || 'CASE STUDY'}</span>
          <Link href="/work" className="text-muted no-underline hover:text-ink">
            ← BACK TO WORK
          </Link>
        </div>

        {/* Hero headline */}
        <header className="pt-8 pb-8">
          <div className="shell relative">
            <h1
              className="font-hand m-0 text-[clamp(44px,6vw,80px)] leading-[1.05] tracking-[-0.01em] max-w-[22ch]"
              style={{ fontWeight: 700 }}
            >
              {cs.client || cs.title}
              {cs.summary ? <> {cs.summary}</> : null}
            </h1>
            <div className="hidden lg:block absolute top-2 right-4 z-10 pointer-events-none">
              <WFNote rot={2}>
                Long-form story:
                <br />
                brief → process →<br />
                outcome + METRICS
              </WFNote>
            </div>
          </div>
        </header>

        {/* 5-col meta strip with dashed borders top + bottom */}
        <section className="border-t border-b border-dashed border-[#6B6558]/60">
          <div
            className="shell py-6 grid gap-8"
            style={{ gridTemplateColumns: `repeat(${metaCells.length}, minmax(0, 1fr))` }}
          >
            {metaCells.map((c, i) => (
              <div key={i}>
                <div className="font-mono-brand text-[10px] tracking-[0.08em] uppercase text-muted">
                  {c.label}
                </div>
                <div className="mt-1.5 text-[15px] font-medium">{c.value}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Full-bleed hero shot — WFImage */}
        <section className="shell py-10">
          <WFImage height={340} caption="[ HERO PRODUCT SCREENSHOT — full bleed ]" />
        </section>

        {/* Brief — 2-col label / body. If no brief, show dotted lines (WFLines) like the wireframe. */}
        <section className="shell py-12 grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-12">
          <div className="font-mono-brand text-[10px] tracking-[0.08em] uppercase text-muted">
            [ THE BRIEF ]
          </div>
          {cs.brief ? (
            <div className="text-[16px] leading-[1.65] max-w-[68ch] whitespace-pre-line">
              {cs.brief}
            </div>
          ) : (
            <WFLines count={5} />
          )}
        </section>

        {/* Dark metrics band */}
        {cs.metrics?.length > 0 && (
          <section className="bg-ink text-paper">
            <div
              className="shell py-10 grid gap-8"
              style={{
                gridTemplateColumns: `repeat(${Math.min(cs.metrics.length, 4)}, minmax(0,1fr))`,
              }}
            >
              {cs.metrics.map((m: any, i: number) => (
                <div key={i}>
                  <div className="font-display text-[clamp(40px,6vw,72px)] leading-none">
                    {m.value}
                  </div>
                  <div className="font-mono-brand text-[11px] tracking-[0.08em] uppercase text-paper/55 mt-3">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Before/After + Flow split */}
        <section className="shell py-14 grid grid-cols-1 md:grid-cols-2 gap-4">
          <WFImage height={220} caption="[ before / after split ]" />
          <WFImage height={220} caption="[ flow diagram ]" />
        </section>
      </main>
      <Footer />
    </>
  );
}
