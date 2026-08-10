import Link from 'next/link';

import { WFImage, WFLines } from '@/components/Wireframe';

/**
 * The pieces every blog listing shares — /blog, /blog/page/N,
 * /blog/category/x and /blog/tag/x all render the same grid, so the markup and
 * the internal-linking behaviour stay identical across them.
 */

export type PostCard = {
  _id: string;
  title?: string;
  slug?: string;
  excerpt?: string;
  publishedAt?: string;
  cover?: Parameters<typeof WFImage>[0]['image'];
  categories?: { _id: string; title?: string; slug?: string }[];
};

const monthYear = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }).toUpperCase();

/** The grid only — callers own the surrounding `.shell` and vertical rhythm. */
export function PostGrid({
  posts,
  priorityCount = 3,
  className = '',
}: {
  posts: PostCard[];
  priorityCount?: number;
  className?: string;
}) {
  if (!posts.length) {
    return <p className="text-muted">No posts here yet.</p>;
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 ${className}`}>
      {posts.map((p, i) => (
        <article key={p._id}>
          <Link href={`/blog/${p.slug}`} className="no-underline text-inherit group block">
            <WFImage
              height={200}
              caption="[ cover ]"
              image={p.cover}
              alt={p.title ? `Cover illustration for ${p.title}` : undefined}
              priority={i < priorityCount}
            />
            <div className="t-meta mt-3 flex items-center gap-2">
              {p.publishedAt && <time dateTime={p.publishedAt}>{monthYear(p.publishedAt)}</time>}
              {p.categories?.[0]?.title && (
                <>
                  <span aria-hidden>·</span>
                  <span>{p.categories[0].title.toUpperCase()}</span>
                </>
              )}
            </div>
            <h2 className="t-h3 mt-2 m-0 group-hover:text-accent transition-colors">{p.title}</h2>
            {p.excerpt ? (
              <p className="t-small mt-2 text-muted">{p.excerpt}</p>
            ) : (
              <div className="mt-2">
                <WFLines count={2} opacity={0.35} />
              </div>
            )}
          </Link>
        </article>
      ))}
    </div>
  );
}

export type Taxon = { _id: string; title?: string; slug?: string; count?: number };

/**
 * Category navigation. These are real crawlable links to
 * `/blog/category/<slug>` rather than the old `?cat=` query, which search
 * engines never indexed separately from /blog.
 */
export function CategoryPills({ categories, active }: { categories: Taxon[]; active?: string }) {
  const pill = (isActive: boolean) =>
    `font-mono-brand text-[11px] tracking-[0.08em] uppercase px-3 py-1.5 rounded-full no-underline ${
      isActive ? 'bg-ink text-paper' : 'text-ink hover:border-ink'
    }`;
  const dashed = { border: '1.5px dashed var(--color-rule)' } as const;

  return (
    <nav className="shell pt-6 pb-2 flex flex-wrap gap-2" aria-label="Post categories">
      <Link href="/blog" className={pill(!active)} style={active ? dashed : undefined}>
        All
      </Link>
      {categories.map((c) => {
        const isActive = active === c.slug;
        return (
          <Link
            key={c._id}
            href={`/blog/category/${c.slug}`}
            className={pill(isActive)}
            style={isActive ? undefined : dashed}
          >
            {c.title}
            {typeof c.count === 'number' && (
              <span className="opacity-55 ml-1.5">{c.count}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Numbered pagination. Every page is a real URL so the whole archive is
 * crawlable without relying on the sitemap alone.
 */
export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const window = 2;
  const numbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= window,
  );

  const cls = (isActive: boolean) =>
    `font-mono-brand text-[12px] px-3 py-2 rounded-[3px] no-underline min-w-[38px] text-center ${
      isActive ? 'bg-ink text-paper' : 'text-ink hover:text-accent'
    }`;
  const dashed = { border: '1.5px dashed var(--color-rule)' } as const;

  return (
    <nav
      className="shell pb-20 flex flex-wrap items-center gap-2"
      aria-label="Pagination"
      role="navigation"
    >
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className={cls(false)} style={dashed} rel="prev">
          ← Prev
        </Link>
      )}
      {numbers.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n - numbers[i - 1] > 1 && (
            <span className="text-muted font-mono-brand text-[12px]" aria-hidden>
              …
            </span>
          )}
          <Link
            href={hrefFor(n)}
            className={cls(n === page)}
            style={n === page ? undefined : dashed}
            aria-current={n === page ? 'page' : undefined}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < totalPages && (
        <Link href={hrefFor(page + 1)} className={cls(false)} style={dashed} rel="next">
          Next →
        </Link>
      )}
    </nav>
  );
}

export type Crumb = { name: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="t-meta">
      <ol className="flex flex-wrap items-center gap-2 list-none m-0 p-0">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && (
              <span className="text-rule" aria-hidden>
                /
              </span>
            )}
            {item.href ? (
              <Link href={item.href} className="text-muted no-underline hover:text-ink">
                {item.name.toUpperCase()}
              </Link>
            ) : (
              <span aria-current="page">{item.name.toUpperCase()}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
