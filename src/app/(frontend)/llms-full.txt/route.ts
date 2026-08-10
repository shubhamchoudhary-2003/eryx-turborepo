import { sanityFetch } from '@/sanity/client';
import { llmsFullQuery } from '@/sanity/queries';
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from '@/sanity/seo';
import { postToMarkdown, type MarkdownPost } from '@/sanity/toMarkdown';

export const revalidate = 3600;

/**
 * The whole article corpus as one Markdown document, so an agent can ingest
 * everything the studio knows in a single fetch instead of crawling 50 URLs.
 */
export async function GET() {
  const posts = await sanityFetch<MarkdownPost[]>({ query: llmsFullQuery, revalidate });

  const header = `# ${SITE_NAME} — full corpus

> ${DEFAULT_DESCRIPTION}

Source: ${SITE_URL}
Articles: ${posts.length}
Index: ${SITE_URL}/llms.txt

Each article below is reproduced in full. Individual Markdown versions are
available by appending \`.md\` to any article URL.

---
`;

  const body =
    header +
    posts
      .map((post) => postToMarkdown(post, { frontmatter: false }))
      .join('\n\n---\n\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
