import { sanityFetch } from '@/sanity/client';
import { postsForFeedQuery } from '@/sanity/queries';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const revalidate = 3600;

export async function GET() {
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000';
  const posts = await sanityFetch<any[]>({ query: postsForFeedQuery, revalidate });

  const items = (posts || [])
    .map(
      (p: any) => `<item>
  <title>${esc(p.title || '')}</title>
  <link>${base}/blog/${p.slug}</link>
  <guid>${base}/blog/${p.slug}</guid>
  <pubDate>${p.publishedAt ? new Date(p.publishedAt).toUTCString() : ''}</pubDate>
  <description>${esc(p.excerpt || '')}</description>
</item>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
<title>Eryx Innovations Lab — Blog</title>
<link>${base}/blog</link>
<description>Notes from the studio.</description>
${items}
</channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml' } });
}
