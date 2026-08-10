import { sanityFetch } from '@/sanity/client';
import { sitemapQuery } from '@/sanity/queries';

type Entry = { slug: string };

export const revalidate = 3600;

export async function GET() {
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000';
  const { pages, posts, caseStudies } = await sanityFetch<{
    pages: Entry[];
    posts: Entry[];
    caseStudies: Entry[];
  }>({ query: sitemapQuery, revalidate });

  const urls = [
    ...(pages || []).map((d) => `${base}/${d.slug === 'home' ? '' : d.slug}`),
    ...(posts || []).map((d) => `${base}/blog/${d.slug}`),
    ...(caseStudies || []).map((d) => `${base}/work/${d.slug}`),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
