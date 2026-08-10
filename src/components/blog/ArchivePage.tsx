import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { sanityFetch } from '@/sanity/client';
import { categoriesQuery, postsCountQuery, postsQuery } from '@/sanity/queries';
import { JsonLd, collectionPageJsonLd, type Crumb as SchemaCrumb } from '@/sanity/seo';

import { Breadcrumbs, CategoryPills, Pagination, PostGrid, type PostCard, type Taxon } from './Archive';

/** Posts per archive page. Also used by the sitemap to enumerate page URLs. */
export const PAGE_SIZE = 12;

export type ArchiveFilter = { cat?: string; tag?: string };

export async function fetchArchive({ page, filter }: { page: number; filter: ArchiveFilter }) {
  const params = { cat: filter.cat ?? '', tag: filter.tag ?? '' };
  const start = (page - 1) * PAGE_SIZE;

  const [posts, total, categories] = await Promise.all([
    sanityFetch<PostCard[]>({
      query: postsQuery,
      params: { ...params, start, end: start + PAGE_SIZE },
    }),
    sanityFetch<number>({ query: postsCountQuery, params }),
    sanityFetch<Taxon[]>({ query: categoriesQuery }),
  ]);

  return { posts, total, categories, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/**
 * One layout behind every listing. Keeping /blog, its numbered pages and the
 * taxonomy archives on the same component means their markup, structured data
 * and internal links can never drift apart.
 */
export function ArchiveLayout({
  eyebrow,
  heading,
  intro,
  posts,
  categories,
  activeCategory,
  page,
  totalPages,
  hrefFor,
  crumbs,
  schema,
}: {
  eyebrow: string;
  heading: string;
  intro?: string;
  posts: PostCard[];
  categories: Taxon[];
  activeCategory?: string;
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
  crumbs: { name: string; href?: string }[];
  schema: { title: string; description: string; path: string; crumbs: SchemaCrumb[] };
}) {
  return (
    <>
      <JsonLd
        data={collectionPageJsonLd({
          title: schema.title,
          description: schema.description,
          path: schema.path,
          items: posts,
          crumbs: schema.crumbs,
        })}
      />
      <Nav active="blog" />
      <main className="relative">
        <header className="pt-10 pb-8">
          <div className="shell">
            <Breadcrumbs items={crumbs} />
            <div className="t-eyebrow mt-4">{eyebrow}</div>
            <h1 className="t-h1 m-0 mt-3">{heading}</h1>
            {intro && <p className="t-lead mt-5 max-w-[720px] text-muted">{intro}</p>}
          </div>
        </header>

        <CategoryPills categories={categories} active={activeCategory} />

        <div className="shell py-16">
          <PostGrid posts={posts} />
        </div>

        <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
      </main>
      <Footer />
    </>
  );
}
