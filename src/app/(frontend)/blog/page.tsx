import { ArchiveLayout, fetchArchive } from '@/components/blog/ArchivePage';
import { buildMetadata } from '@/sanity/seo';

export const revalidate = 60;

const TITLE = 'Commerce engineering field notes';
const DESCRIPTION =
  'Deep guides on MedusaJS, headless commerce and replatforming — architecture, migrations, payments and the production details nobody writes down.';

export const metadata = buildMetadata({
  title: 'Blog',
  description: DESCRIPTION,
  path: '/blog',
});

export default async function BlogIndex() {
  const { posts, categories, totalPages } = await fetchArchive({ page: 1, filter: {} });

  return (
    <ArchiveLayout
      eyebrow="[ Field notes ]"
      heading={TITLE}
      intro={DESCRIPTION}
      posts={posts}
      categories={categories}
      page={1}
      totalPages={totalPages}
      hrefFor={(n) => (n === 1 ? '/blog' : `/blog/page/${n}`)}
      crumbs={[{ name: 'Home', href: '/' }, { name: 'Blog' }]}
      schema={{
        title: TITLE,
        description: DESCRIPTION,
        path: '/blog',
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ],
      }}
    />
  );
}
