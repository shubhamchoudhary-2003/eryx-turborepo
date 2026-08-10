import { sanityFetch } from '@/sanity/client';
import { llmsIndexQuery, postBySlugQuery } from '@/sanity/queries';
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from '@/sanity/seo';
import { postToMarkdown, type MarkdownPost } from '@/sanity/toMarkdown';

export const revalidate = 60;

/**
 * Serves the Markdown version of a page. Reached through `src/middleware.ts`,
 * which rewrites `/<path>.md`, `/<path>/index.html.md` and any request sending
 * `Accept: text/markdown` — the three access patterns Medusa's docs established.
 *
 * The requested page travels in the path (`/api/md/blog/foo`) rather than a
 * query string, because a middleware rewrite does not carry the query through.
 */

const markdown = (body: string, status = 200) =>
  new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=3600',
      'X-Robots-Tag': 'noindex',
    },
  });

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const { path: segments } = await params;
  const path = `/${(segments || []).join('/')}`.replace(/\/$/, '') || '/';

  const postMatch = path.match(/^\/blog\/([^/]+)$/);
  if (postMatch) {
    const post = await sanityFetch<MarkdownPost & { categories?: any; tags?: any; authors?: any }>({
      query: postBySlugQuery,
      params: { slug: postMatch[1] },
    });
    if (!post) return markdown(`# Not found\n\nNo article at ${absoluteUrl(path)}.\n`, 404);

    return markdown(
      postToMarkdown({
        ...post,
        categories: (post.categories || []).map((c: any) => c?.title),
        tags: (post.tags || []).map((t: any) => t?.title),
        authors: (post.authors || []).map((a: any) => a?.name),
      }),
    );
  }

  // Everything else gets the index — enough for an agent to find its way,
  // without duplicating page layout logic in a second renderer.
  const { posts } = await sanityFetch<{ posts: { title?: string; slug?: string; excerpt?: string }[] }>(
    { query: llmsIndexQuery, revalidate },
  );

  return markdown(`---
title: ${SITE_NAME}
source: ${absoluteUrl(path)}
---

# ${SITE_NAME}

> ${DEFAULT_DESCRIPTION}

A Markdown rendering is available for every article. This path (\`${path}\`) is a
page rather than an article, so here is the article index instead.

${(posts || [])
  .map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.excerpt || ''}`)
  .join('\n')}

Full corpus: ${SITE_URL}/llms-full.txt
Index: ${SITE_URL}/llms.txt
`);
}
