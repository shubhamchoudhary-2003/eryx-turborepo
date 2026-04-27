import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { RichText } from '@payloadcms/richtext-lexical/react';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { WFImage } from '@/components/Wireframe';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const payload = await getPayload({ config });
  const r = await payload.find({ collection: 'posts', where: { slug: { equals: slug } }, limit: 1 });
  const post: any = r.docs[0];
  return { title: post?.title || 'Post', description: post?.excerpt };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const payload = await getPayload({ config });
  const r = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  });
  const post: any = r.docs[0];
  if (!post) return notFound();
  return (
    <>
      <Nav active="blog" />
      <main className="relative">
        <div className="shell pt-8 pb-2 flex justify-between items-center font-mono-brand text-[10.5px] tracking-[0.08em] uppercase text-muted border-b border-dashed border-[#6B6558]/60">
          <span>
            POST_{post.slug?.slice(0, 8).toUpperCase()}
            {post.publishedAt &&
              ` · ${new Date(post.publishedAt)
                .toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
                .toUpperCase()}`}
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
                    key={c.id || c}
                    href={`/blog?cat=${c.slug || c}`}
                    className="no-underline text-ink hover:text-accent"
                  >
                    [ {(c.title || c).toUpperCase()} ]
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
            <div className="prose-content text-[17px] leading-[1.7]">
              {post.body && <RichText data={post.body} />}
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
