import { notFound, redirect } from 'next/navigation';

import { ArchiveLayout, PAGE_SIZE, fetchArchive } from '@/components/blog/ArchivePage';
import { sanityFetch } from '@/sanity/client';
import { categoriesQuery, categoryBySlugQuery, postsCountQuery } from '@/sanity/queries';
import { buildMetadata } from '@/sanity/seo';

export const revalidate = 60;

type Category = { title?: string; description?: string };

/** Pages 2..n for each category. Page 1 stays at /blog/category/<slug>. */
export async function generateStaticParams() {
  const cats = await sanityFetch<{ slug: string }[]>({ query: categoriesQuery });
  const params: { slug: string; n: string }[] = [];

  for (const cat of cats) {
    const total = await sanityFetch<number>({
      query: postsCountQuery,
      params: { cat: cat.slug, tag: '' },
    });
    const pages = Math.ceil(total / PAGE_SIZE);
    for (let n = 2; n <= pages; n++) params.push({ slug: cat.slug, n: String(n) });
  }

  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; n: string }>;
}) {
  const { slug, n } = await params;
  const cat = await sanityFetch<Category>({ query: categoryBySlugQuery, params: { slug } });
  return buildMetadata({
    title: `${cat?.title || slug} articles — page ${n}`,
    description: cat?.description,
    path: `/blog/category/${slug}/page/${n}`,
  });
}

export default async function CategoryArchivePage({
  params,
}: {
  params: Promise<{ slug: string; n: string }>;
}) {
  const { slug, n } = await params;
  const page = Number(n);

  if (!Number.isInteger(page) || page < 1) return notFound();
  if (page === 1) redirect(`/blog/category/${slug}`);

  const cat = await sanityFetch<Category>({ query: categoryBySlugQuery, params: { slug } });
  if (!cat) return notFound();

  const { posts, categories, totalPages } = await fetchArchive({ page, filter: { cat: slug } });
  if (page > totalPages) return notFound();

  const title = `${cat.title} articles — page ${page}`;
  const description =
    cat.description || `Every post we have published on ${cat.title}, page ${page}.`;

  return (
    <ArchiveLayout
      eyebrow={`[ ${(cat.title || '').toUpperCase()} / PAGE ${page} OF ${totalPages} ]`}
      heading={title}
      posts={posts}
      categories={categories}
      activeCategory={slug}
      page={page}
      totalPages={totalPages}
      hrefFor={(p) => (p === 1 ? `/blog/category/${slug}` : `/blog/category/${slug}/page/${p}`)}
      crumbs={[
        { name: 'Home', href: '/' },
        { name: 'Blog', href: '/blog' },
        { name: cat.title || slug, href: `/blog/category/${slug}` },
        { name: `Page ${page}` },
      ]}
      schema={{
        title,
        description,
        path: `/blog/category/${slug}/page/${page}`,
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: cat.title || slug, path: `/blog/category/${slug}` },
          { name: `Page ${page}`, path: `/blog/category/${slug}/page/${page}` },
        ],
      }}
    />
  );
}
