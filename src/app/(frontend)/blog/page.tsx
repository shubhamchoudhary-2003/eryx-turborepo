import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WFImage, WFLines } from '@/components/Wireframe';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Blog' };

export default async function BlogIndex({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string; cat?: string }>;
}) {
  const sp = await searchParams;
  const payload = await getPayload({ config });
  const where: any = {};
  if (sp.cat) where['categories.slug'] = { equals: sp.cat };
  if (sp.tag) where['tags.slug'] = { equals: sp.tag };
  const r = await payload.find({
    collection: 'posts',
    limit: 50,
    sort: '-publishedAt',
    where,
    depth: 1,
  });
  const cats = await payload.find({ collection: 'categories', limit: 50 });
  return (
    <>
      <Nav active="blog" />
      <main className="relative">
        <header className="pt-12 pb-8" style={{ borderBottom: '1.5px dashed #6B6558' }}>
          <div className="shell">
            <div className="font-mono-brand text-[11px] tracking-[0.06em] text-muted">
              [ FIELD NOTES / {r.totalDocs} POSTS ]
            </div>
            <h1
              className="font-hand m-0 mt-3 text-[clamp(48px,7vw,88px)] leading-[1.05] tracking-[-0.01em]"
              style={{ fontWeight: 700 }}
            >
              Notes from the studio.
            </h1>
          </div>
        </header>

        {/* Category pills — dashed border, active = solid */}
        <div className="shell pt-6 pb-2 flex flex-wrap gap-2">
          <Link
            href="/blog"
            className={`font-mono-brand text-[11px] tracking-[0.08em] uppercase px-3 py-1.5 rounded-full no-underline ${
              !sp.cat ? 'bg-ink text-paper' : 'text-ink hover:border-ink'
            }`}
            style={!sp.cat ? undefined : { border: '1.5px dashed #6B6558' }}
          >
            ALL
          </Link>
          {cats.docs.map((c: any) => {
            const active = sp.cat === c.slug;
            return (
              <Link
                key={c.id}
                href={`/blog?cat=${c.slug}`}
                className={`font-mono-brand text-[11px] tracking-[0.08em] uppercase px-3 py-1.5 rounded-full no-underline ${
                  active ? 'bg-ink text-paper' : 'text-ink hover:border-ink'
                }`}
                style={active ? undefined : { border: '1.5px dashed #6B6558' }}
              >
                {c.title}
              </Link>
            );
          })}
        </div>

        <div className="shell py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {r.docs.map((p: any) => (
            <Link
              key={p.id}
              href={`/blog/${p.slug}`}
              className="no-underline text-inherit group"
            >
              <article>
                <WFImage height={180} caption="[ cover ]" />
                {p.publishedAt && (
                  <div className="font-mono-brand text-[10.5px] tracking-[0.08em] uppercase text-muted mt-3">
                    {new Date(p.publishedAt)
                      .toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                      })
                      .toUpperCase()}
                    {p.readingTime ? ` · ${p.readingTime} MIN` : ''}
                  </div>
                )}
                <h3 className="font-display text-[20px] leading-[1.2] mt-1.5 m-0 tracking-[-0.01em] group-hover:text-accent transition-colors">
                  {p.title}
                </h3>
                {p.excerpt ? (
                  <p className="mt-2 text-[13px] text-ink/75">{p.excerpt}</p>
                ) : (
                  <div className="mt-2">
                    <WFLines count={2} opacity={0.35} />
                  </div>
                )}
              </article>
            </Link>
          ))}
          {r.docs.length === 0 && (
            <div className="text-muted col-span-full">No posts yet.</div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
