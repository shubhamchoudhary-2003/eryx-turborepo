import { notFound } from 'next/navigation';

import { ArchiveLayout, fetchArchive } from '@/components/blog/ArchivePage';
import { sanityFetch } from '@/sanity/client';
import { tagBySlugQuery, tagsQuery } from '@/sanity/queries';
import { buildMetadata } from '@/sanity/seo';

export const revalidate = 60;

type Tag = { _id: string; title?: string; slug?: string };

export async function generateStaticParams() {
  const tags = await sanityFetch<Tag[]>({ query: tagsQuery });
  return tags.map((t) => ({ slug: t.slug as string }));
}

const describe = (tag: Tag) =>
  `Articles tagged ${tag.title} — hands-on notes from the commerce builds we ship.`;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tag = await sanityFetch<Tag>({ query: tagBySlugQuery, params: { slug } });
  if (!tag) return buildMetadata({ title: 'Tag', path: `/blog/tag/${slug}`, index: false });

  return buildMetadata({
    title: `${tag.title} articles`,
    description: describe(tag),
    path: `/blog/tag/${slug}`,
  });
}

export default async function TagArchive({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tag = await sanityFetch<Tag>({ query: tagBySlugQuery, params: { slug } });
  if (!tag) return notFound();

  const { posts, categories, totalPages } = await fetchArchive({ page: 1, filter: { tag: slug } });
  // A tag with nothing behind it is a soft 404, not a thin page to index.
  if (!posts.length) return notFound();

  const title = `${tag.title} articles`;

  return (
    <ArchiveLayout
      eyebrow={`[ TAG / ${(tag.title || '').toUpperCase()} ]`}
      heading={title}
      intro={describe(tag)}
      posts={posts}
      categories={categories}
      page={1}
      totalPages={totalPages}
      hrefFor={(n) => (n === 1 ? `/blog/tag/${slug}` : `/blog/tag/${slug}/page/${n}`)}
      crumbs={[
        { name: 'Home', href: '/' },
        { name: 'Blog', href: '/blog' },
        { name: tag.title || slug },
      ]}
      schema={{
        title,
        description: describe(tag),
        path: `/blog/tag/${slug}`,
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: tag.title || slug, path: `/blog/tag/${slug}` },
        ],
      }}
    />
  );
}
