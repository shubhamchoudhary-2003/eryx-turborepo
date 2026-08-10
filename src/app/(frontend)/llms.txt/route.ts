import { sanityFetch } from '@/sanity/client';
import { llmsIndexQuery } from '@/sanity/queries';
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from '@/sanity/seo';

export const revalidate = 3600;

type Item = { title?: string; slug?: string; excerpt?: string; categories?: (string | null)[] };

const line = (title: string, path: string, excerpt?: string) =>
  `- [${title}](${absoluteUrl(path)})${excerpt ? `: ${excerpt.replace(/\s+/g, ' ').trim()}` : ''}`;

/**
 * The `llms.txt` convention: a single Markdown index an agent can read in one
 * request to learn what the site covers and where to go next. Follows the
 * layout Medusa uses for its own docs — H1, blockquote summary, then linked
 * sections.
 */
export async function GET() {
  const { posts, pages, caseStudies, services } = await sanityFetch<{
    posts: Item[];
    pages: Item[];
    caseStudies: Item[];
    services: Item[];
  }>({ query: llmsIndexQuery, revalidate });

  // Grouping by category gives an agent the topic clusters, not just a list.
  const byCategory = new Map<string, Item[]>();
  for (const post of posts || []) {
    const key = post.categories?.filter(Boolean)[0] || 'Other';
    byCategory.set(key, [...(byCategory.get(key) || []), post]);
  }
  const clusters = [...byCategory.entries()].sort((a, b) => b[1].length - a[1].length);

  const body = `# ${SITE_NAME}

> ${DEFAULT_DESCRIPTION} We specialise in MedusaJS builds, Shopify replatforming and headless commerce for regulated and high-risk categories.

This file follows the llms.txt convention. Every page on this site is also
available as Markdown by appending \`.md\` to its URL, or by sending an
\`Accept: text/markdown\` header. The complete corpus is at
${SITE_URL}/llms-full.txt.

## Site

${line('Home', '/', DEFAULT_DESCRIPTION)}
${line('Services', '/services', 'What we build and how engagements are scoped.')}
${line('Work', '/work', 'Case studies from recent commerce and platform builds.')}
${line('Pricing', '/pricing', 'Engagement models and what they cost.')}
${line('Process', '/process', 'How a build runs, week by week.')}
${line('About', '/about', 'Who we are and where we are.')}
${line('Contact', '/contact', 'Start a project.')}
${line('Blog', '/blog', 'Field notes on commerce engineering.')}

## Services

${(services || []).map((s) => line(s.title || '', `/services#${s.slug}`, s.excerpt)).join('\n') || '_None published._'}

## Case studies

${(caseStudies || []).map((c) => line(c.title || '', `/work/${c.slug}`, c.excerpt)).join('\n') || '_None published._'}

${clusters
  .map(
    ([category, items]) => `## Articles — ${category}

${items.map((p) => line(p.title || '', `/blog/${p.slug}`, p.excerpt)).join('\n')}`,
  )
  .join('\n\n')}

## Other pages

${(pages || [])
  .filter((p) => p.slug !== 'home')
  .map((p) => line(p.title || '', `/${p.slug}`, p.excerpt))
  .join('\n') || '_None published._'}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
