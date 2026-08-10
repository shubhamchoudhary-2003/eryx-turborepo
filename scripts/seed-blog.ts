/**
 * Seeds every `content/blog/*.md` file into Sanity as a `post` document.
 *
 *   yarn seed:blog            # idempotent upsert
 *   yarn seed:blog --print    # emit the mutation payload, write nothing
 *   yarn seed:blog --prune    # also delete markdown-managed posts whose file is gone
 *   yarn seed:blog --only=slug-a,slug-b
 *
 * Follows the conventions in `scripts/seed.ts`: deterministic `_id`s
 * (`post-<slug>`) and `_key`s, `createOrReplace`, published immediately. The two
 * seeders coexist — this one never touches the four original demo posts, which
 * carry no `source` field.
 */
import { createClient } from '@sanity/client';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { parsePost, type SlugIndex } from './lib/markdownToPortableText';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_WRITE_TOKEN;

const PRINT = process.argv.includes('--print');
const PRUNE = process.argv.includes('--prune');
const ONLY = process.argv
  .find((a) => a.startsWith('--only='))
  ?.slice('--only='.length)
  .split(',')
  .filter(Boolean);

if (!projectId || !dataset) {
  throw new Error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID / NEXT_PUBLIC_SANITY_DATASET.');
}
if (!token && !PRINT) {
  throw new Error('Missing SANITY_API_WRITE_TOKEN — needed to write documents.');
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2024-10-01',
  token,
  useCdn: false,
});

const CONTENT_DIR = join(process.cwd(), 'content', 'blog');
const TAXONOMY = JSON.parse(
  readFileSync(join(process.cwd(), 'content', 'taxonomy.json'), 'utf8'),
) as {
  categories: Record<string, { title: string; description: string }>;
  tags: Record<string, string>;
  authors: Record<string, string>;
};

const slugRef = (prefix: string, slug: string) => `${prefix}-${slug}`;
const ref = (_ref: string) => ({ _type: 'reference' as const, _ref });
const keyedRefs = (ids: string[], prefix: string) =>
  ids.map((id, i) => ({ ...ref(id), _key: `${prefix}${i}` }));

const titleCase = (slug: string) =>
  slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

const asArray = (v: string | string[] | undefined): string[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

function isoDate(value: string | undefined, fallback: string) {
  if (!value) return fallback;
  // Bare `2026-01-14` becomes a stable 09:00 UTC timestamp rather than midnight,
  // so posts published on the same day still order sensibly by time.
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T09:00:00.000Z` : value;
}

async function main() {
  const files = readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .sort();

  if (!files.length) {
    console.log('No markdown files in content/blog — nothing to seed.');
    return;
  }

  // Pass 1: front matter only, to build the slug → document map that lets
  // site-relative markdown links resolve into real Sanity references.
  const raws = files.map((file) => ({ file, raw: readFileSync(join(CONTENT_DIR, file), 'utf8') }));
  const slugs: SlugIndex = new Map();

  for (const { file, raw } of raws) {
    const { frontmatter } = parsePost(raw);
    const slug = (frontmatter.slug as string) || file.replace(/\.md$/, '');
    slugs.set(`/blog/${slug}`, { _id: slugRef('post', slug), _type: 'post' });
  }

  // Documents that already exist in the dataset are linkable too.
  if (!PRINT) {
    const existing = await client.fetch<{ _id: string; _type: string; slug: string }[]>(
      `*[_type in ["page","post","caseStudy","service"] && defined(slug.current)]{ _id, _type, "slug": slug.current }`,
    );
    for (const doc of existing) {
      const path =
        doc._type === 'post'
          ? `/blog/${doc.slug}`
          : doc._type === 'caseStudy'
            ? `/work/${doc.slug}`
            : doc._type === 'service'
              ? `/services`
              : doc.slug === 'home'
                ? '/'
                : `/${doc.slug}`;
      if (!slugs.has(path)) slugs.set(path, { _id: doc._id, _type: doc._type });
    }
  }

  // Pass 2: build the documents.
  const posts: Record<string, unknown>[] = [];
  const usedCategories = new Set<string>();
  const usedTags = new Set<string>();
  const report: { slug: string; words: number; faq: number; links: number }[] = [];

  for (const { file, raw } of raws) {
    const parsed = parsePost(raw, slugs);
    const fm = parsed.frontmatter;
    const slug = (fm.slug as string) || file.replace(/\.md$/, '');
    if (ONLY && !ONLY.includes(slug)) continue;

    const categories = asArray(fm.category ?? fm.categories);
    const tags = asArray(fm.tags);
    const authors = asArray(fm.author ?? fm.authors);

    categories.forEach((c) => usedCategories.add(c));
    tags.forEach((t) => usedTags.add(t));

    const publishedAt = isoDate(fm.publishedAt as string, new Date(0).toISOString());

    posts.push({
      _id: slugRef('post', slug),
      _type: 'post',
      source: 'markdown',
      title: fm.title as string,
      slug: { _type: 'slug', current: slug },
      excerpt: fm.excerpt as string,
      body: parsed.body,
      publishedAt,
      ...(fm.updatedAt ? { updatedAt: isoDate(fm.updatedAt as string, publishedAt) } : {}),
      ...(categories.length
        ? { categories: keyedRefs(categories.map((c) => slugRef('category', c)), 'c') }
        : {}),
      ...(tags.length ? { tags: keyedRefs(tags.map((t) => slugRef('tag', t)), 't') } : {}),
      ...(authors.length
        ? {
            authors: keyedRefs(
              authors.map((a) => TAXONOMY.authors[a] || slugRef('author', a)),
              'a',
            ),
          }
        : {}),
      ...(parsed.faq.length
        ? {
            faq: parsed.faq.map((item, i) => ({
              _type: 'faqItem',
              _key: `f${i}`,
              question: item.question,
              answer: item.answer,
            })),
          }
        : {}),
      seo: {
        _type: 'seo',
        metaTitle: (fm.metaTitle as string) || (fm.title as string),
        metaDescription: (fm.metaDescription as string) || (fm.excerpt as string),
        ...(fm.focusKeyword ? { focusKeyword: fm.focusKeyword as string } : {}),
      },
    });

    report.push({
      slug,
      words: parsed.wordCount,
      faq: parsed.faq.length,
      links: parsed.internalLinks.length,
    });
  }

  // Taxonomy documents referenced by the posts, created if missing.
  const taxonomyDocs = [
    ...[...usedCategories].map((slug) => ({
      _id: slugRef('category', slug),
      _type: 'category',
      title: TAXONOMY.categories[slug]?.title || titleCase(slug),
      slug: { _type: 'slug', current: slug },
      ...(TAXONOMY.categories[slug]?.description
        ? { description: TAXONOMY.categories[slug].description }
        : {}),
    })),
    ...[...usedTags].map((slug) => ({
      _id: slugRef('tag', slug),
      _type: 'tag',
      title: TAXONOMY.tags[slug] || titleCase(slug),
      slug: { _type: 'slug', current: slug },
    })),
  ];

  const docs = [...taxonomyDocs, ...posts];

  if (PRINT) {
    process.stdout.write(
      JSON.stringify({ mutations: docs.map((doc) => ({ createOrReplace: doc })) }, null, 2),
    );
    return;
  }

  // Chunked so a 50-post seed does not exceed the mutation size limit.
  const CHUNK = 10;
  for (let i = 0; i < docs.length; i += CHUNK) {
    const slice = docs.slice(i, i + CHUNK);
    await slice.reduce((tx, doc) => tx.createOrReplace(doc as never), client.transaction()).commit();
    console.log(`  wrote ${Math.min(i + CHUNK, docs.length)}/${docs.length}`);
  }

  if (PRUNE) {
    const keep = posts.map((p) => p._id as string);
    const orphans = await client.fetch<string[]>(
      `*[_type == "post" && source == "markdown" && !(_id in $keep)]._id`,
      { keep },
    );
    if (orphans.length) {
      await orphans.reduce((tx, id) => tx.delete(id), client.transaction()).commit();
      console.log(`  pruned ${orphans.length} orphaned post(s)`);
    }
  }

  console.log(`\nSeeded ${posts.length} post(s) and ${taxonomyDocs.length} taxonomy doc(s).\n`);
  console.table(report);

  // `words` counts prose, tables and the FAQ — not code blocks. A technical post
  // can be substantial at 800 prose words; below that it is genuinely thin.
  const thin = report.filter((r) => r.words < 800);
  if (thin.length) {
    console.warn(
      `⚠ ${thin.length} post(s) under 800 prose words (code excluded): ${thin
        .map((t) => t.slug)
        .join(', ')}`,
    );
  }

  const unlinked = report.filter((r) => r.links < 2);
  if (unlinked.length) {
    console.warn(
      `⚠ ${unlinked.length} post(s) with fewer than 2 internal links: ${unlinked
        .map((t) => t.slug)
        .join(', ')}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
