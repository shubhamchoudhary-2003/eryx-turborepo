import { notFound, redirect } from 'next/navigation';

import { ArchiveLayout, PAGE_SIZE, fetchArchive } from '@/components/blog/ArchivePage';
import { sanityFetch } from '@/sanity/client';
import { postsCountQuery, tagBySlugQuery, tagsQuery } from '@/sanity/queries';
import { buildMetadata } from '@/sanity/seo';

export const revalidate = 60;

type Tag = { title?: string; slug?: string; count?: number };

export async function generateStaticParams() {
  const tags = await sanityFetch<Tag[]>({ query: tagsQuery });
  const params: { slug: string; n: string }[] = [];

  for (const tag of tags) {
    if (!tag.slug) continue;
    const total = await sanityFetch<number>({
      query: postsCountQuery,
      params: { cat: '', tag: tag.slug },
    });
    const pages = Math.ceil(total / PAGE_SIZE);
    for (let n = 2; n <= pages; n++) params.push({ slug: tag.slug as string, n: String(n) });
  }

  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; n: string }>;
}) {
  const { slug, n } = await params;
  const tag = await sanityFetch<Tag>({ query: tagBySlugQuery, params: { slug } });
  return buildMetadata({
    title: `${tag?.title || slug} articles — page ${n}`,
    path: `/blog/tag/${slug}/page/${n}`,
  });
}

export default async function TagArchivePage({
  params,
}: {
  params: Promise<{ slug: string; n: string }>;
}) {
  const { slug, n } = await params;
  const page = Number(n);

  if (!Number.isInteger(page) || page < 1) return notFound();
  if (page === 1) redirect(`/blog/tag/${slug}`);

  const tag = await sanityFetch<Tag>({ query: tagBySlugQuery, params: { slug } });
  if (!tag) return notFound();

  const { posts, categories, totalPages } = await fetchArchive({ page, filter: { tag: slug } });
  if (page > totalPages) return notFound();

  const title = `${tag.title} articles — page ${page}`;
  const description = `Articles tagged ${tag.title}, page ${page}.`;

  return (
    <ArchiveLayout
      eyebrow={`[ TAG / ${(tag.title || '').toUpperCase()} / PAGE ${page} ]`}
      heading={title}
      posts={posts}
      categories={categories}
      page={page}
      totalPages={totalPages}
      hrefFor={(p) => (p === 1 ? `/blog/tag/${slug}` : `/blog/tag/${slug}/page/${p}`)}
      crumbs={[
        { name: 'Home', href: '/' },
        { name: 'Blog', href: '/blog' },
        { name: tag.title || slug, href: `/blog/tag/${slug}` },
        { name: `Page ${page}` },
      ]}
      schema={{
        title,
        description,
        path: `/blog/tag/${slug}/page/${page}`,
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: tag.title || slug, path: `/blog/tag/${slug}` },
          { name: `Page ${page}`, path: `/blog/tag/${slug}/page/${page}` },
        ],
      }}
    />
  );
}
