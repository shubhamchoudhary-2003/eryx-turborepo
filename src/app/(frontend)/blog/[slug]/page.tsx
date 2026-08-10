import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WFImage } from '@/components/Wireframe';
import { sanityFetch } from '@/sanity/client';
import { PortableText, readingTime } from '@/sanity/portableText';
import { postBySlugQuery } from '@/sanity/queries';
import { JsonLd, articleJsonLd, buildMetadata } from '@/sanity/seo';

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await sanityFetch<any>({ query: postBySlugQuery, params: { slug } });
  return buildMetadata({
    title: post?.title || 'Post',
    description: post?.excerpt,
    seo: post?.seo,
    path: `/blog/${slug}`,
    type: 'article',
    publishedTime: post?.publishedAt,
    authors: (post?.authors || []).map((a: any) => a.name).filter(Boolean),
  });
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await sanityFetch<any>({ query: postBySlugQuery, params: { slug } });
  if (!post) return notFound();

  const minutes = readingTime(post.body);

  return (
    <>
      <JsonLd data={articleJsonLd(post)} />
      <Nav active="blog" />
      <main className="relative">
        <div className="shell pt-8 pb-2 flex justify-between items-center font-mono-brand text-[10.5px] tracking-[0.08em] uppercase text-muted border-b border-dashed border-[#6B6558]/60">
          <span>
            POST_{post.slug?.slice(0, 8).toUpperCase()}
            {post.publishedAt &&
              ` · ${new Date(post.publishedAt)
                .toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
                .toUpperCase()}`}
            {` · ${minutes} MIN`}
          </span>
          <Link href="/blog" className="text-muted no-underline hover:text-ink">
            ← BACK TO FIELD NOTES
          </Link>
        </div>

        <header className="pt-8 pb-8">
          <div className="shell max-w-[820px]">
            <h1
              className="font-hand m-0 text-[clamp(40px,5.5vw,68px)] leading-[1.05] tracking-[-0.01em]"
              style={{ fontWeight: 700 }}
            >
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-6 text-[18px] leading-[1.55] text-muted">{post.excerpt}</p>
            )}
            {post.categories?.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2 font-mono-brand text-[11px]">
                {post.categories.map((c: any) => (
                  <Link
                    key={c._id}
                    href={`/blog?cat=${c.slug}`}
                    className="no-underline text-ink hover:text-accent"
                  >
                    [ {(c.title || '').toUpperCase()} ]
                  </Link>
                ))}
              </div>
            )}
          </div>
        </header>

        <div className="shell">
          <WFImage height={340} caption="[ cover image — full bleed ]" />
        </div>

        <article className="py-16">
          <div className="shell max-w-[720px]">
            <div className="text-[17px] leading-[1.7]">
              <PortableText value={post.body} />
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
