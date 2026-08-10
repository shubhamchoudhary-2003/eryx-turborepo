import { NextResponse, type NextRequest } from 'next/server';

/**
 * Markdown access for agents, following the convention Medusa's docs use:
 *
 *   /blog/foo.md                 → Markdown
 *   /blog/foo/index.html.md      → Markdown
 *   Accept: text/markdown        → Markdown for any page URL
 *
 * All three rewrite to `/api/md?path=…`. Rewriting (not redirecting) keeps the
 * requested URL stable, so an agent can cite the address it actually asked for.
 */

const MARKDOWN_SUFFIXES = ['/index.html.md', '.md'];

/** Paths that must never be answered with Markdown. */
const EXCLUDED = /^\/(studio|api|_next|favicon|sitemap|robots|feed|llms)/;

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Legacy `?cat=`/`?tag=` filters now live at real, indexable URLs. Redirecting
  // here rather than in the page keeps /blog itself statically prerendered.
  if (pathname === '/blog') {
    const cat = searchParams.get('cat');
    const tag = searchParams.get('tag');
    if (cat || tag) {
      const target = request.nextUrl.clone();
      target.pathname = cat ? `/blog/category/${cat}` : `/blog/tag/${tag}`;
      target.search = '';
      return NextResponse.redirect(target, 308);
    }
  }

  if (EXCLUDED.test(pathname)) return NextResponse.next();

  const suffix = MARKDOWN_SUFFIXES.find((s) => pathname.endsWith(s));
  const acceptsMarkdown = (request.headers.get('accept') || '')
    .split(',')
    .some((type) => type.trim().startsWith('text/markdown'));

  if (!suffix && !acceptsMarkdown) return NextResponse.next();

  const path = suffix ? pathname.slice(0, -suffix.length) || '/' : pathname;

  return NextResponse.rewrite(new URL(`/api/md${path === '/' ? '' : path}`, request.url));
}

export const config = {
  // Skip Next internals and static files outright — the handler above still
  // guards the rest.
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
