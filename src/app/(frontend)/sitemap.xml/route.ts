import { PAGE_SIZE } from '@/components/blog/ArchivePage';
import { sanityFetch } from '@/sanity/client';
import { sitemapQuery } from '@/sanity/queries';
import { SITE_URL, absoluteUrl } from '@/sanity/seo';

type Entry = { slug: string; lastmod?: string };

export const revalidate = 3600;

type Url = { loc: string; lastmod?: string; changefreq: string; priority: number };

/**
 * Hand-rolled rather than `app/sitemap.ts` so every URL carries a real
 * `lastmod` from the document and so the static routes — which have no `page`
 * document behind them — are not silently missing.
 */
const STATIC_ROUTES: { path: string; priority: number; changefreq: string }[] = [
  { path: '/', priority: 1.0, changefreq: 'weekly' },
  { path: '/services', priority: 0.9, changefreq: 'monthly' },
  { path: '/work', priority: 0.8, changefreq: 'monthly' },
  { path: '/blog', priority: 0.9, changefreq: 'daily' },
  { path: '/pricing', priority: 0.7, changefreq: 'monthly' },
  { path: '/about', priority: 0.6, changefreq: 'monthly' },
  { path: '/process', priority: 0.6, changefreq: 'yearly' },
  { path: '/contact', priority: 0.8, changefreq: 'yearly' },
  { path: '/careers', priority: 0.4, changefreq: 'monthly' },
];

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function GET() {
  const { pages, posts, caseStudies, categories, tags, postCount } = await sanityFetch<{
    pages: Entry[];
    posts: Entry[];
    caseStudies: Entry[];
    categories: Entry[];
    tags: Entry[];
    postCount: number;
  }>({ query: sitemapQuery, revalidate });

  const seen = new Set<string>();
  const urls: Url[] = [];

  const add = (loc: string, priority: number, changefreq: string, lastmod?: string) => {
    const absolute = absoluteUrl(loc);
    if (seen.has(absolute)) return;
    seen.add(absolute);
    urls.push({ loc: absolute, lastmod, changefreq, priority });
  };

  const newestPost = (posts || [])[0]?.lastmod;

  for (const route of STATIC_ROUTES) {
    add(
      route.path,
      route.priority,
      route.changefreq,
      route.path === '/blog' ? newestPost : undefined,
    );
  }

  // CMS pages that are not one of the hardcoded routes above.
  for (const page of pages || []) {
    add(page.slug === 'home' ? '/' : `/${page.slug}`, 0.6, 'monthly', page.lastmod);
  }

  // Posts carry the highest priority after the home page — they are the reason
  // most of this traffic arrives.
  for (const post of posts || []) {
    add(`/blog/${post.slug}`, 0.8, 'monthly', post.lastmod);
  }

  for (let n = 2; n <= Math.ceil((postCount || 0) / PAGE_SIZE); n++) {
    add(`/blog/page/${n}`, 0.4, 'weekly', newestPost);
  }

  for (const cat of categories || []) {
    add(`/blog/category/${cat.slug}`, 0.7, 'weekly', cat.lastmod);
  }

  for (const tag of tags || []) {
    add(`/blog/tag/${tag.slug}`, 0.5, 'weekly', tag.lastmod);
  }

  for (const study of caseStudies || []) {
    add(`/work/${study.slug}`, 0.7, 'monthly', study.lastmod);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escape(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority.toFixed(1)}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      'X-Sitemap-Source': SITE_URL,
    },
  });
}
