import { getPayload } from 'payload';
import config from '@payload-config';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function GET() {
  const payload = await getPayload({ config });
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000';
  const { docs } = await payload.find({ collection: 'posts', limit: 50, sort: '-publishedAt' });
  const items = docs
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
