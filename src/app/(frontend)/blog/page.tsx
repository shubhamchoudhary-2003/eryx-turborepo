import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WFImage, WFLines } from '@/components/Wireframe';
import { sanityFetch } from '@/sanity/client';
import { categoriesQuery, postsQuery } from '@/sanity/queries';
import { buildMetadata } from '@/sanity/seo';

export const revalidate = 60;
export const metadata = buildMetadata({
  title: 'Blog',
  description: 'Field notes from the studio — engineering, design and process writing from the Eryx team.',
  path: '/blog',
});

export default async function BlogIndex({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string; cat?: string }>;
}) {
  const sp = await searchParams;
  const [posts, cats] = await Promise.all([
    sanityFetch<any[]>({
      query: postsQuery,
      params: { cat: sp.cat ?? '', tag: sp.tag ?? '' },
    }),
    sanityFetch<any[]>({ query: categoriesQuery }),
  ]);

  return (
    <>
      <Nav active="blog" />
      <main className="relative">
        <header className="pt-12 pb-8" >
          <div className="shell">
            <div className="t-eyebrow">
              [ FIELD NOTES / {posts.length} POSTS ]
            </div>
            <h1 className="t-h1 m-0 mt-3 ">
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
            style={!sp.cat ? undefined : { border: '1.5px dashed var(--color-rule)' }}
          >
            ALL
          </Link>
          {cats.map((c: any) => {
            const active = sp.cat === c.slug;
            return (
              <Link
                key={c._id}
                href={`/blog?cat=${c.slug}`}
                className={`font-mono-brand text-[11px] tracking-[0.08em] uppercase px-3 py-1.5 rounded-full no-underline ${
                  active ? 'bg-ink text-paper' : 'text-ink hover:border-ink'
                }`}
                style={active ? undefined : { border: '1.5px dashed var(--color-rule)' }}
              >
                {c.title}
              </Link>
            );
          })}
        </div>

        <div className="shell py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((p: any) => (
            <Link
              key={p._id}
              href={`/blog/${p.slug}`}
              className="no-underline text-inherit group"
            >
              <article>
                <WFImage height={200} caption="[ cover ]" image={p.cover} />
                {p.publishedAt && (
                  <div className="t-meta mt-3">
                    {new Date(p.publishedAt)
                      .toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                      })
                      .toUpperCase()}
                  </div>
                )}
                <h3 className="t-h3 mt-2 m-0 group-hover:text-accent transition-colors">
                  {p.title}
                </h3>
                {p.excerpt ? (
                  <p className="t-small mt-2 text-muted">{p.excerpt}</p>
                ) : (
                  <div className="mt-2">
                    <WFLines count={2} opacity={0.35} />
                  </div>
                )}
              </article>
            </Link>
          ))}
          {posts.length === 0 && (
            <div className="text-muted col-span-full">No posts yet.</div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
