import { SITE_NAME, absoluteUrl } from './seo';

/**
 * Portable Text → Markdown.
 *
 * The inverse of `scripts/lib/markdownToPortableText.ts`, used to serve the
 * AI-crawler surfaces: `/llms.txt`, `/llms-full.txt`, and the `.md` variant of
 * every page. Agents that can read a clean Markdown version of a page cite it
 * far more reliably than one they have to strip HTML out of first.
 */

type Span = { _type: 'span'; text?: string; marks?: string[] };
type MarkDef = { _key: string; _type: string; href?: string; reference?: { _type?: string; slug?: string } };
type Block = {
  _type: string;
  style?: string;
  listItem?: 'bullet' | 'number';
  children?: Span[];
  markDefs?: MarkDef[];
  [key: string]: unknown;
};

function internalHref(ref: MarkDef['reference']): string {
  const slug = ref?.slug;
  if (!slug) return '/';
  switch (ref?._type) {
    case 'post':
      return `/blog/${slug}`;
    case 'caseStudy':
      return `/work/${slug}`;
    case 'service':
      return `/services#${slug}`;
    default:
      return slug === 'home' ? '/' : `/${slug}`;
  }
}

/** Re-applies decorators and link annotations to one block's spans. */
function inlineToMarkdown(block: Block): string {
  const defs = new Map((block.markDefs || []).map((d) => [d._key, d]));

  return (block.children || [])
    .map((span) => {
      let text = span.text ?? '';
      if (!text) return '';

      const marks = span.marks || [];
      // Code first so the backticks end up innermost.
      if (marks.includes('code')) text = `\`${text}\``;
      if (marks.includes('strong')) text = `**${text}**`;
      if (marks.includes('em')) text = `_${text}_`;
      if (marks.includes('strike-through')) text = `~~${text}~~`;

      for (const mark of marks) {
        const def = defs.get(mark);
        if (!def) continue;
        const href =
          def._type === 'internalLink'
            ? absoluteUrl(internalHref(def.reference))
            : def.href?.startsWith('/')
              ? absoluteUrl(def.href)
              : def.href;
        if (href) text = `[${text}](${href})`;
      }

      return text;
    })
    .join('');
}

const HEADING_PREFIX: Record<string, string> = {
  h1: '## ',
  h2: '## ',
  h3: '### ',
  h4: '#### ',
};

export function portableTextToMarkdown(blocks: unknown[] | undefined): string {
  if (!blocks?.length) return '';

  const out: string[] = [];
  let numberedIndex = 0;

  for (const raw of blocks) {
    const block = raw as Block;

    if (block._type === 'block') {
      const text = inlineToMarkdown(block);
      if (!text.trim()) continue;

      if (block.listItem === 'bullet') {
        out.push(`- ${text}`);
        numberedIndex = 0;
        continue;
      }
      if (block.listItem === 'number') {
        numberedIndex += 1;
        out.push(`${numberedIndex}. ${text}`);
        continue;
      }
      numberedIndex = 0;

      if (block.style && HEADING_PREFIX[block.style]) {
        out.push('', `${HEADING_PREFIX[block.style]}${text}`, '');
        continue;
      }
      if (block.style === 'blockquote') {
        out.push('', `> ${text}`, '');
        continue;
      }
      out.push('', text, '');
      continue;
    }

    numberedIndex = 0;

    switch (block._type) {
      case 'codeBlock': {
        const language = (block.language as string) || '';
        const filename = block.filename ? ` title=${block.filename}` : '';
        out.push('', `\`\`\`${language}${filename}`, String(block.code || ''), '```', '');
        break;
      }

      case 'callout': {
        const inner = portableTextToMarkdown(block.body as unknown[]);
        const title = block.title ? ` ${block.title}` : '';
        out.push('', `:::${block.tone || 'note'}${title}`, inner.trim(), ':::', '');
        break;
      }

      case 'dataTable': {
        const headers = (block.headers as string[]) || [];
        const rows = (block.rows as { cells?: string[] }[]) || [];
        if (!headers.length) break;
        out.push(
          '',
          `| ${headers.join(' | ')} |`,
          `| ${headers.map(() => '---').join(' | ')} |`,
          ...rows.map((r) => `| ${(r.cells || []).join(' | ')} |`),
          '',
        );
        if (block.caption) out.push(`_${block.caption}_`, '');
        break;
      }

      case 'pullQuote': {
        const attribution = block.attribution ? ` — ${block.attribution}` : '';
        out.push('', `> ${block.quote}${attribution}`, '');
        break;
      }

      case 'imageWithAlt': {
        if (block.alt || block.caption) out.push('', `![${block.alt || ''}](image)`, '');
        break;
      }

      case 'videoEmbed': {
        out.push('', `[${block.caption || 'Video'}](${block.url})`, '');
        break;
      }

      case 'divider':
        out.push('', '---', '');
        break;
    }
  }

  return out
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export type MarkdownPost = {
  title?: string;
  slug?: string;
  excerpt?: string;
  publishedAt?: string;
  updatedAt?: string;
  categories?: (string | null)[];
  tags?: (string | null)[];
  authors?: (string | null)[];
  faq?: { question?: string; answer?: string }[];
  body?: unknown[];
};

const day = (iso?: string) => (iso ? iso.slice(0, 10) : undefined);

/** One post as a standalone Markdown document, front matter included. */
export function postToMarkdown(post: MarkdownPost, { frontmatter = true } = {}): string {
  const url = absoluteUrl(`/blog/${post.slug}`);
  const meta = [
    `title: ${post.title}`,
    `source: ${url}`,
    post.excerpt ? `description: ${post.excerpt}` : '',
    post.publishedAt ? `published: ${day(post.publishedAt)}` : '',
    post.updatedAt ? `updated: ${day(post.updatedAt)}` : '',
    post.authors?.filter(Boolean).length ? `authors: ${post.authors.filter(Boolean).join(', ')}` : '',
    post.categories?.filter(Boolean).length
      ? `categories: ${post.categories.filter(Boolean).join(', ')}`
      : '',
    post.tags?.filter(Boolean).length ? `tags: ${post.tags.filter(Boolean).join(', ')}` : '',
    `site: ${SITE_NAME}`,
  ].filter(Boolean);

  const faq = post.faq?.length
    ? [
        '',
        '## FAQ',
        ...post.faq.flatMap((f) => ['', `### ${f.question}`, '', String(f.answer || '')]),
      ]
    : [];

  return [
    ...(frontmatter ? ['---', ...meta, '---', ''] : []),
    `# ${post.title}`,
    '',
    // Without front matter the canonical URL still has to travel with the text,
    // or an agent quoting the corpus has nothing to cite.
    ...(frontmatter ? [] : [`Source: ${url}`, '']),
    ...(post.excerpt ? [`> ${post.excerpt}`, ''] : []),
    portableTextToMarkdown(post.body),
    ...faq,
    '',
  ].join('\n');
}
