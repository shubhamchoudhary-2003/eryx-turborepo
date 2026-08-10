import { SITE_URL } from '@/sanity/seo';

export const revalidate = 86400;

/**
 * AI crawlers are named explicitly rather than left to the wildcard. The studio
 * wants to be cited by assistants, so the answer engines get an unambiguous
 * allow plus a pointer at the Markdown surfaces they read best.
 */
const AI_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Bytespider',
  'Amazonbot',
  'meta-externalagent',
];

export function GET() {
  const base = SITE_URL;

  const body = `# ${base}/robots.txt

User-agent: *
Allow: /
Disallow: /studio
Disallow: /api/
Allow: /api/og
Disallow: /*?cat=
Disallow: /*?tag=

${AI_AGENTS.map((agent) => `User-agent: ${agent}\nAllow: /\nDisallow: /studio\n`).join('\n')}
# Structured entry points for agents:
#   ${base}/llms.txt        — index of every page worth reading
#   ${base}/llms-full.txt   — the full corpus as Markdown
#   append .md to any URL   — that page as Markdown

Sitemap: ${base}/sitemap.xml
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
