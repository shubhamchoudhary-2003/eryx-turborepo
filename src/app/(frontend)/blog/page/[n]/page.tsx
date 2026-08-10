import { notFound, redirect } from 'next/navigation';

import { ArchiveLayout, PAGE_SIZE, fetchArchive } from '@/components/blog/ArchivePage';
import { sanityFetch } from '@/sanity/client';
import { postsCountQuery } from '@/sanity/queries';
import { buildMetadata } from '@/sanity/seo';

export const revalidate = 60;

const DESCRIPTION =
  'Deep guides on MedusaJS, headless commerce and replatforming — architecture, migrations, payments and the production details nobody writes down.';

/** Every archive page is prerendered so the whole library is crawlable. */
export async function generateStaticParams() {
  const total = await sanityFetch<number>({ query: postsCountQuery, params: { cat: '', tag: '' } });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  // Page 1 lives at /blog; numbered pages start at 2.
  return Array.from({ length: Math.max(0, pages - 1) }, (_, i) => ({ n: String(i + 2) }));
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  return buildMetadata({
    title: `Blog — page ${n}`,
    description: DESCRIPTION,
    path: `/blog/page/${n}`,
  });
}

export default async function BlogPageN({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const page = Number(n);

  if (!Number.isInteger(page) || page < 1) return notFound();
  // Page 1 has a canonical home at /blog — never let it exist twice.
  if (page === 1) redirect('/blog');

  const { posts, categories, totalPages } = await fetchArchive({ page, filter: {} });
  if (page > totalPages) return notFound();

  const title = `Field notes — page ${page}`;

  return (
    <ArchiveLayout
      eyebrow={`[ Field notes / page ${page} of ${totalPages} ]`}
      heading={title}
      posts={posts}
      categories={categories}
      page={page}
      totalPages={totalPages}
      hrefFor={(p) => (p === 1 ? '/blog' : `/blog/page/${p}`)}
      crumbs={[{ name: 'Home', href: '/' }, { name: 'Blog', href: '/blog' }, { name: `Page ${page}` }]}
      schema={{
        title,
        description: DESCRIPTION,
        path: `/blog/page/${page}`,
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: `Page ${page}`, path: `/blog/page/${page}` },
        ],
      }}
    />
  );
}
