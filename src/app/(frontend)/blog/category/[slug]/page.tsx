import { notFound } from 'next/navigation';

import { ArchiveLayout, fetchArchive } from '@/components/blog/ArchivePage';
import { sanityFetch } from '@/sanity/client';
import { categoriesQuery, categoryBySlugQuery } from '@/sanity/queries';
import { buildMetadata } from '@/sanity/seo';

export const revalidate = 60;

type Category = {
  _id: string;
  title?: string;
  slug?: string;
  description?: string;
  seo?: Parameters<typeof buildMetadata>[0]['seo'];
};

export async function generateStaticParams() {
  const cats = await sanityFetch<{ slug: string }[]>({ query: categoriesQuery });
  return cats.map((c) => ({ slug: c.slug }));
}

const describe = (cat: Category) =>
  cat.description ||
  `Every post we have published on ${cat.title} — written by the engineers who build on it.`;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = await sanityFetch<Category>({ query: categoryBySlugQuery, params: { slug } });
  if (!cat) return buildMetadata({ title: 'Category', path: `/blog/category/${slug}`, index: false });

  return buildMetadata({
    title: `${cat.title} articles`,
    description: describe(cat),
    seo: cat.seo,
    path: `/blog/category/${slug}`,
  });
}

export default async function CategoryArchive({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = await sanityFetch<Category>({ query: categoryBySlugQuery, params: { slug } });
  if (!cat) return notFound();

  const { posts, categories, totalPages } = await fetchArchive({ page: 1, filter: { cat: slug } });
  if (!posts.length) return notFound();

  const title = `${cat.title} articles`;

  return (
    <ArchiveLayout
      eyebrow={`[ ${(cat.title || '').toUpperCase()} / ${posts.length} POSTS ]`}
      heading={title}
      intro={describe(cat)}
      posts={posts}
      categories={categories}
      activeCategory={slug}
      page={1}
      totalPages={totalPages}
      hrefFor={(n) => (n === 1 ? `/blog/category/${slug}` : `/blog/category/${slug}/page/${n}`)}
      crumbs={[
        { name: 'Home', href: '/' },
        { name: 'Blog', href: '/blog' },
        { name: cat.title || slug },
      ]}
      schema={{
        title,
        description: describe(cat),
        path: `/blog/category/${slug}`,
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: cat.title || slug, path: `/blog/category/${slug}` },
        ],
      }}
    />
  );
}
