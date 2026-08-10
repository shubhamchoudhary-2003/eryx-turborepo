import { notFound } from 'next/navigation';
import Link from 'next/link';

import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WFImage } from '@/components/Wireframe';
import { Breadcrumbs, type PostCard } from '@/components/blog/Archive';
import { PostFaq, RelatedPosts, TableOfContents } from '@/components/blog/PostAside';
import { sanityFetch } from '@/sanity/client';
import { PortableText, headings, readingTime, wordCount } from '@/sanity/portableText';
import { postBySlugQuery, postSlugsQuery, relatedPostsQuery } from '@/sanity/queries';
import { JsonLd, buildMetadata, postGraph } from '@/sanity/seo';

export const revalidate = 60;

/** Prerender the whole library rather than paying first-visit ISR on each post. */
export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>({ query: postSlugsQuery });
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await sanityFetch<any>({ query: postBySlugQuery, params: { slug } });
  if (!post) return buildMetadata({ title: 'Not found', path: `/blog/${slug}`, index: false });

  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    seo: post.seo,
    path: `/blog/${slug}`,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt || post._updatedAt,
    section: post.categories?.[0]?.title,
    keywords: (post.tags || []).map((t: any) => t.title).filter(Boolean),
    authors: (post.authors || []).map((a: any) => a.name).filter(Boolean),
  });
}

const fullDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await sanityFetch<any>({ query: postBySlugQuery, params: { slug } });
  if (!post) return notFound();

  const minutes = readingTime(post.body);
  const words = wordCount(post.body);
  const toc = headings(post.body);
  const category = post.categories?.[0];

  const related = await sanityFetch<PostCard[]>({
    query: relatedPostsQuery,
    params: {
      slug,
      tags: (post.tags || []).map((t: any) => t.slug).filter(Boolean),
      cats: (post.categories || []).map((c: any) => c.slug).filter(Boolean),
    },
  });

  const updated = post.updatedAt || post._updatedAt;
  const wasUpdated =
    updated && post.publishedAt && new Date(updated).getTime() - new Date(post.publishedAt).getTime() > 864e5;

  return (
    <>
      <JsonLd data={postGraph(post, { wordCount: words, minutes })} />
      <Nav active="blog" />
      <main className="relative">
        <div className="shell pt-8 pb-3 flex flex-wrap justify-between items-center gap-3 border-b border-dashed border-[var(--color-rule)]/60">
          <Breadcrumbs
            items={[
              { name: 'Home', href: '/' },
              { name: 'Blog', href: '/blog' },
              ...(category
                ? [{ name: category.title, href: `/blog/category/${category.slug}` }]
                : []),
              { name: post.title },
            ]}
          />
          <span className="t-meta">{minutes} MIN READ</span>
        </div>

        <header className="pt-10 pb-8">
          <div className="shell max-w-[820px]">
            <h1 className="t-h1 m-0">{post.title}</h1>
            {post.excerpt && (
              <p className="mt-6 text-[18px] leading-[1.55] text-muted">{post.excerpt}</p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 t-meta">
              {post.authors?.length > 0 && (
                <span>
                  BY {post.authors.map((a: any) => a.name).filter(Boolean).join(', ').toUpperCase()}
                </span>
              )}
              {post.publishedAt && (
                <time dateTime={post.publishedAt}>{fullDate(post.publishedAt).toUpperCase()}</time>
              )}
              {/* Surfacing the refresh date is both honest and a freshness signal. */}
              {wasUpdated && (
                <span className="text-accent">
                  UPDATED <time dateTime={updated}>{fullDate(updated).toUpperCase()}</time>
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="shell">
          <WFImage
            height={420}
            caption="[ cover image ]"
            image={post.cover}
            alt={post.cover?.alt || `Cover illustration for ${post.title}`}
            priority
          />
        </div>

        <div className="shell py-16 grid grid-cols-1 lg:grid-cols-[minmax(0,720px)_260px] lg:gap-16 justify-center">
          <article className="min-w-0">
            <div className="text-[17px] leading-[1.7]">
              <PortableText value={post.body} />
            </div>

            <PostFaq items={post.faq || []} />

            {post.tags?.length > 0 && (
              <div className="mt-14 pt-8 border-t-[1.5px] border-dashed border-rule flex flex-wrap items-center gap-2">
                <span className="t-meta mr-1">TAGGED</span>
                {post.tags.map((t: any) => (
                  <Link
                    key={t._id}
                    href={`/blog/tag/${t.slug}`}
                    className="font-mono-brand text-[11px] tracking-[0.08em] uppercase px-3 py-1.5 rounded-full no-underline text-ink hover:text-accent"
                    style={{ border: '1.5px dashed var(--color-rule)' }}
                  >
                    {t.title}
                  </Link>
                ))}
              </div>
            )}

            <RelatedPosts posts={related || []} />
          </article>

          <aside className="order-first lg:order-last">
            <TableOfContents items={toc} />
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
