import { getPayload } from 'payload';
import config from '@payload-config';

export async function GET() {
  const payload = await getPayload({ config });
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000';
  const [pages, posts, work] = await Promise.all([
    payload.find({ collection: 'pages', limit: 500 }),
    payload.find({ collection: 'posts', limit: 500 }),
    payload.find({ collection: 'caseStudies', limit: 500 }),
  ]);
  const urls = [
    ...pages.docs.map((d: any) => `${base}/${d.slug === 'home' ? '' : d.slug}`),
    ...posts.docs.map((d: any) => `${base}/blog/${d.slug}`),
    ...work.docs.map((d: any) => `${base}/work/${d.slug}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
