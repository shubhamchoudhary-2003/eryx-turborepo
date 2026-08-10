/**
 * Markdown → Portable Text.
 *
 * Posts are authored as plain `.md` files in `content/blog/` because 50+
 * long-form articles are unreviewable as nested TypeScript literals. This
 * converter turns them into exactly the block types the Studio already knows
 * (`src/sanity/schema/objects/richText.ts`) — nothing new is invented for
 * content, so anything seeded here stays editable in the Studio afterwards.
 *
 * Supported:
 *   ## / ### / ####          → block styles h2 / h3 / h4
 *   paragraphs               → block style normal
 *   - item  /  1. item       → bullet / number lists
 *   > quote                  → block style blockquote
 *   ```ts title=foo.ts       → codeBlock
 *   :::note Title … :::      → callout (note | tip | warning | sticky)
 *   :::quote Attribution …   → pullQuote
 *   | a | b |                → dataTable
 *   ---                      → divider
 *   **b** _i_ `c` ~~s~~ [l]  → marks, with site-relative links resolved to
 *                              `internalLink` references when the slug is known
 *
 * Keys are derived from a per-document counter, so re-running the seed against
 * unchanged markdown produces byte-identical documents rather than churn.
 */

export type SlugIndex = Map<string, { _id: string; _type: string }>;

type Span = { _type: 'span'; _key: string; text: string; marks: string[] };
type MarkDef = Record<string, unknown> & { _key: string; _type: string };
type Block = {
  _type: string;
  _key: string;
  style?: string;
  markDefs?: MarkDef[];
  children?: Span[];
  listItem?: 'bullet' | 'number';
  level?: number;
  /** Present on the non-`block` members: callout, dataTable, pullQuote, … */
  [key: string]: unknown;
};

export type PortableBlock = Block | Record<string, unknown>;

export type Frontmatter = Record<string, string | string[]>;

export type FaqItem = { question: string; answer: string };

export type ParsedPost = {
  frontmatter: Frontmatter;
  body: PortableBlock[];
  faq: FaqItem[];
  /** Plain-text word count, used for `wordCount` in JSON-LD. */
  wordCount: number;
  /** Site-relative paths this post links to, for link-graph auditing. */
  internalLinks: string[];
};

// ---------------------------------------------------------------------------
// Front matter
// ---------------------------------------------------------------------------

/**
 * A deliberately small YAML subset: `key: value`, `key: [a, b]`, and block
 * sequences of scalars. Post front matter never needs more than that, and a
 * hand-rolled reader keeps the content pipeline dependency-free.
 */
export function parseFrontmatter(raw: string): { frontmatter: Frontmatter; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { frontmatter: {}, body: raw };

  const frontmatter: Frontmatter = {};
  const lines = match[1].split(/\r?\n/);
  let pendingKey: string | null = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;

    const seqItem = line.match(/^\s*-\s+(.*)$/);
    if (seqItem && pendingKey) {
      const list = (frontmatter[pendingKey] as string[]) || [];
      list.push(unquote(seqItem[1]));
      frontmatter[pendingKey] = list;
      continue;
    }

    const pair = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!pair) continue;

    const [, key, value] = pair;
    if (!value.trim()) {
      pendingKey = key;
      frontmatter[key] = [];
      continue;
    }
    pendingKey = null;

    const inlineList = value.trim().match(/^\[(.*)\]$/);
    frontmatter[key] = inlineList
      ? inlineList[1]
          .split(',')
          .map((v) => unquote(v.trim()))
          .filter(Boolean)
      : unquote(value.trim());
  }

  return { frontmatter, body: raw.slice(match[0].length) };
}

function unquote(value: string) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

// ---------------------------------------------------------------------------
// Inline marks
// ---------------------------------------------------------------------------

/** Earliest-match tokenizer. Order matters: code wins so `**` inside it is literal. */
const INLINE_PATTERNS: { mark: string; re: RegExp }[] = [
  { mark: 'code', re: /`([^`]+)`/ },
  { mark: 'strong', re: /\*\*([^*]+)\*\*/ },
  { mark: 'strike-through', re: /~~([^~]+)~~/ },
  { mark: 'em', re: /(?<![*\w])\*([^*\n]+)\*(?!\*)/ },
  { mark: 'em', re: /(?<![_\w])_([^_\n]+)_(?![_\w])/ },
  { mark: '@link', re: /\[([^\]]+)\]\(([^)\s]+)\)/ },
];

type InlineCtx = {
  key: () => string;
  markDefs: MarkDef[];
  slugs: SlugIndex;
  internalLinks: Set<string>;
};

function pushSpan(children: Span[], ctx: InlineCtx, text: string, marks: string[]) {
  if (!text) return;
  const last = children[children.length - 1];
  if (last && sameMarks(last.marks, marks)) {
    last.text += text;
    return;
  }
  children.push({ _type: 'span', _key: ctx.key(), text, marks: [...marks] });
}

const sameMarks = (a: string[], b: string[]) =>
  a.length === b.length && a.every((m, i) => m === b[i]);

/**
 * Site-relative hrefs become `internalLink` annotations when the target slug is
 * known, so Sanity holds a real reference (and the Studio shows the backlink)
 * rather than a string that silently rots when a slug changes.
 */
function linkMarkDef(href: string, ctx: InlineCtx): MarkDef {
  const _key = ctx.key();
  const external = /^(https?:)?\/\//.test(href) || href.startsWith('mailto:') || href.startsWith('tel:');

  if (!external) {
    const path = href.split('#')[0].replace(/\/$/, '') || '/';
    ctx.internalLinks.add(path);
    const target = ctx.slugs.get(path);
    if (target) {
      return {
        _key,
        _type: 'internalLink',
        // Weak, because posts cross-link freely: a strong reference would make
        // the seed order-dependent and would block deleting any linked post.
        reference: { _type: 'reference', _ref: target._id, _weak: true },
      };
    }
  }

  return { _key, _type: 'link', href, newTab: external };
}

function parseInline(text: string, ctx: InlineCtx, marks: string[], children: Span[]) {
  let rest = text;

  while (rest) {
    let best: { index: number; length: number; mark: string; inner: string; href?: string } | null =
      null;

    for (const { mark, re } of INLINE_PATTERNS) {
      const m = rest.match(re);
      if (!m || m.index === undefined) continue;
      if (best && m.index >= best.index) continue;
      best = {
        index: m.index,
        length: m[0].length,
        mark,
        inner: m[1],
        href: mark === '@link' ? m[2] : undefined,
      };
    }

    if (!best) {
      pushSpan(children, ctx, rest, marks);
      return;
    }

    pushSpan(children, ctx, rest.slice(0, best.index), marks);

    if (best.mark === '@link') {
      const def = linkMarkDef(best.href!, ctx);
      ctx.markDefs.push(def);
      parseInline(best.inner, ctx, [...marks, def._key], children);
    } else if (best.mark === 'code') {
      // Code spans are literal — no nested parsing.
      pushSpan(children, ctx, best.inner, [...marks, 'code']);
    } else {
      parseInline(best.inner, ctx, [...marks, best.mark], children);
    }

    rest = rest.slice(best.index + best.length);
  }
}

// ---------------------------------------------------------------------------
// Block parsing
// ---------------------------------------------------------------------------

function keyer(prefix: string) {
  let n = 0;
  return () => `${prefix}${(n++).toString(36)}`;
}

export function markdownToPortableText(
  markdown: string,
  slugs: SlugIndex = new Map(),
): { blocks: PortableBlock[]; faq: FaqItem[]; wordCount: number; internalLinks: string[] } {
  const blockKey = keyer('b');
  const spanKey = keyer('s');
  const internalLinks = new Set<string>();

  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: PortableBlock[] = [];
  const faq: FaqItem[] = [];

  let inFaqSection = false;
  let currentFaq: FaqItem | null = null;
  let i = 0;

  const flushFaq = () => {
    if (currentFaq && currentFaq.question) {
      currentFaq.answer = currentFaq.answer.trim();
      if (currentFaq.answer) faq.push(currentFaq);
    }
    currentFaq = null;
  };

  const textBlock = (style: string, text: string, listItem?: 'bullet' | 'number'): Block => {
    const ctx: InlineCtx = { key: spanKey, markDefs: [], slugs, internalLinks };
    const children: Span[] = [];
    parseInline(text.trim(), ctx, [], children);
    return {
      _type: 'block',
      _key: blockKey(),
      style,
      markDefs: ctx.markDefs,
      children: children.length ? children : [{ _type: 'span', _key: spanKey(), text: '', marks: [] }],
      ...(listItem ? { listItem, level: 1 } : {}),
    };
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // ---- blank -----------------------------------------------------------
    if (!trimmed) {
      i++;
      continue;
    }

    // ---- fenced code -----------------------------------------------------
    const fence = trimmed.match(/^```(\w+)?(?:\s+title=(.+))?$/);
    if (fence) {
      const code: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== '```') {
        code.push(lines[i]);
        i++;
      }
      i++; // closing fence
      if (!inFaqSection) {
        blocks.push({
          _type: 'codeBlock',
          _key: blockKey(),
          language: fence[1] || 'text',
          ...(fence[2] ? { filename: fence[2].trim() } : {}),
          code: code.join('\n'),
        });
      }
      continue;
    }

    // ---- container directives (callout / pull quote) ---------------------
    const directive = trimmed.match(/^:::(note|tip|warning|sticky|quote)(?:\s+(.*))?$/);
    if (directive) {
      const inner: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        inner.push(lines[i]);
        i++;
      }
      i++; // closing :::
      const kind = directive[1];
      const label = (directive[2] || '').trim();

      if (kind === 'quote') {
        blocks.push({
          _type: 'pullQuote',
          _key: blockKey(),
          quote: inner.join(' ').trim(),
          ...(label ? { attribution: label } : {}),
        });
      } else {
        const nested = markdownToPortableText(inner.join('\n'), slugs);
        blocks.push({
          _type: 'callout',
          _key: blockKey(),
          tone: kind,
          ...(label ? { title: label } : {}),
          // The callout schema only allows plain blocks in its body.
          body: nested.blocks.filter((b) => (b as Block)._type === 'block'),
        });
        nested.internalLinks.forEach((l) => internalLinks.add(l));
      }
      continue;
    }

    // ---- table -----------------------------------------------------------
    if (trimmed.startsWith('|') && lines[i + 1]?.trim().match(/^\|[\s:|-]+\|$/)) {
      const cells = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = cells(trimmed);
      i += 2; // header + separator
      const rows: { _type: 'tableRow'; _key: string; cells: string[] }[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push({ _type: 'tableRow', _key: blockKey(), cells: cells(lines[i]) });
        i++;
      }
      blocks.push({ _type: 'dataTable', _key: blockKey(), headers, rows });
      continue;
    }

    // ---- headings --------------------------------------------------------
    const heading = trimmed.match(/^(#{2,4})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();

      // `## FAQ` switches into extraction mode: the questions below become the
      // post's `faq` field (rendered by the page, and emitted as FAQPage
      // JSON-LD) instead of ordinary body blocks.
      if (level === 2) {
        flushFaq();
        inFaqSection = /^(faq|faqs|frequently asked questions)$/i.test(text);
        if (inFaqSection) {
          i++;
          continue;
        }
      }

      if (inFaqSection && level === 3) {
        flushFaq();
        currentFaq = { question: text, answer: '' };
        i++;
        continue;
      }

      blocks.push(textBlock(`h${level}`, text));
      i++;
      continue;
    }

    // ---- divider ---------------------------------------------------------
    if (/^(---|\*\*\*)$/.test(trimmed)) {
      blocks.push({ _type: 'divider', _key: blockKey(), style: 'dashed' });
      i++;
      continue;
    }

    // ---- blockquote ------------------------------------------------------
    if (trimmed.startsWith('> ')) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quote.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(textBlock('blockquote', quote.join(' ')));
      continue;
    }

    // ---- lists -----------------------------------------------------------
    const bullet = trimmed.match(/^[-*]\s+(.*)$/);
    const numbered = trimmed.match(/^\d+\.\s+(.*)$/);
    if (bullet || numbered) {
      const kind: 'bullet' | 'number' = bullet ? 'bullet' : 'number';
      while (i < lines.length) {
        const t = lines[i].trim();
        const m = kind === 'bullet' ? t.match(/^[-*]\s+(.*)$/) : t.match(/^\d+\.\s+(.*)$/);
        if (!m) break;
        // Wrapped continuation lines belong to the item above.
        let text = m[1];
        i++;
        while (i < lines.length && lines[i].startsWith('  ') && lines[i].trim()) {
          text += ` ${lines[i].trim()}`;
          i++;
        }
        blocks.push(textBlock('normal', text, kind));
      }
      continue;
    }

    // ---- paragraph -------------------------------------------------------
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i].trim())) {
      para.push(lines[i].trim());
      i++;
    }
    const text = para.join(' ');
    if (inFaqSection && currentFaq) {
      currentFaq.answer += (currentFaq.answer ? ' ' : '') + text;
    } else if (!inFaqSection) {
      blocks.push(textBlock('normal', text));
    }
  }

  flushFaq();

  // Counts everything a reader sees — callout bodies, table cells and the FAQ
  // included — so the "thin post" warning in the seeder means something.
  const collect = (list: PortableBlock[]): string[] =>
    list.flatMap((raw) => {
      const b = raw as Block;
      if (b._type === 'block') return (b.children || []).map((c) => c.text ?? '');
      if (b._type === 'callout') return collect((b.body as PortableBlock[]) || []);
      if (b._type === 'dataTable') {
        return [
          ...((b.headers as string[]) || []),
          ...(((b.rows as { cells?: string[] }[]) || []).flatMap((r) => r.cells || [])),
        ];
      }
      if (b._type === 'pullQuote') return [String(b.quote || '')];
      return [];
    });

  const wordCount = [
    ...collect(blocks),
    ...faq.flatMap((f) => [f.question, f.answer]),
  ]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;

  return { blocks, faq, wordCount, internalLinks: [...internalLinks] };
}

/** Lines that must interrupt a running paragraph. */
function isBlockStart(line: string) {
  return (
    /^#{2,4}\s/.test(line) ||
    line.startsWith('```') ||
    line.startsWith(':::') ||
    line.startsWith('> ') ||
    line.startsWith('|') ||
    /^[-*]\s/.test(line) ||
    /^\d+\.\s/.test(line) ||
    /^(---|\*\*\*)$/.test(line)
  );
}

/** Full parse of one `.md` file. */
export function parsePost(raw: string, slugs: SlugIndex = new Map()): ParsedPost {
  const { frontmatter, body } = parseFrontmatter(raw);
  const { blocks, faq, wordCount, internalLinks } = markdownToPortableText(body, slugs);
  return { frontmatter, body: blocks, faq, wordCount, internalLinks };
}
